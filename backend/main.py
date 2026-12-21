
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pathlib import Path
import shutil
import uuid

from backend.PDF_Expert.src.pdf_loader import extract_text
from backend.PDF_Expert.src.text_chunker import chunk_text
from backend.PDF_Expert.src.embedder import model
from backend.PDF_Expert.src.vector_store import create_vector_store
from backend.PDF_Expert.src.retriever import retrieve
from backend.PDF_Expert.src.generator import generate_answer


class ChatRequest(BaseModel):
    document_id: str
    question: str

app = FastAPI(title="PDF Chatbot API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = Path("backend/uploads")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

# Temporary in-memory storage for processed documents
documents = {}


@app.get("/")
def home():
    return {"message": "PDF Chatbot API is running"}


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.post("/api/upload")
async def upload_pdf(file: UploadFile = File(...)):

    if not file.filename or Path(file.filename).suffix.lower() != ".pdf":
        raise HTTPException(
            status_code=400,
            detail="Please upload a PDF file"
        )

    document_id = str(uuid.uuid4())
    file_path = UPLOAD_DIR / f"{document_id}.pdf"

    try:
        with file_path.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # Extract PDF text
        text = extract_text(str(file_path))

        if not text.strip():
            raise HTTPException(
                status_code=400,
                detail="No readable text found in this PDF"
            )

        # Split text into chunks
        chunks = chunk_text(text)

        # Generate embeddings
        embeddings = model.encode(chunks)

        # Create FAISS vector index
        index = create_vector_store(embeddings)

        documents[document_id] = {
            "chunks": chunks,
            "index": index,
            "file_name": file.filename
        }

        return {
            "message": "PDF uploaded and processed successfully",
            "document_id": document_id,
            "file_name": file.filename,
            "total_chunks": len(chunks)
        }

    except HTTPException:
        file_path.unlink(missing_ok=True)
        raise

    except Exception as e:
        file_path.unlink(missing_ok=True)
        raise HTTPException(status_code=500, detail=str(e))

    finally:
        await file.close()

@app.post("/api/chat")
def chat(request: ChatRequest):

    doc = documents.get(request.document_id)

    if not doc:
        raise HTTPException(
            status_code= 404,
            detail="Bro what bro?? Where's the doc?"
        )

    if not request.question.strip():
        raise HTTPException(
            status_code=400,
        detail="Question not found brrruuhhhh :("
        )

    retrieved_chunks = retrieve(
        request.question,
        model,
        doc["index"],
        doc["chunks"],
        top_k=5
    )

    answer = generate_answer(
        request.question,
        retrieved_chunks
    )

    return{
        "answer": answer,
        "sources": retrieved_chunks
    }