# PDFchatweb

# PDFchat_web — AI-Powered PDF Chatbot

An AI-powered PDF chatbot that allows users to upload PDF documents and interact with their content through natural language conversations.

The application uses **Retrieval-Augmented Generation (RAG)** to retrieve relevant information from uploaded documents and generate context-aware answers using a locally running Large Language Model (LLM).

Instead of manually searching through lengthy PDF documents, users can simply ask questions and receive answers based on the document's content, along with the retrieved text sources.

---

## Overview

PDFchat_web is a full-stack application that integrates a React frontend with a Python FastAPI backend and a locally hosted RAG pipeline.

The system follows a document-based question-answering approach:

1. The user uploads a PDF document.
2. The backend extracts text from the PDF.
3. Extracted text is divided into smaller chunks.
4. Each chunk is converted into a vector embedding.
5. The embeddings are stored in a FAISS vector index.
6. When a user asks a question, the system retrieves the most relevant chunks.
7. The retrieved context is passed to an LLM.
8. The LLM generates an answer based on the retrieved document content.
9. The frontend displays the answer and retrieved sources.

## Key Features

- **PDF Upload:** Upload PDF documents through a web interface.
- **Automated Text Extraction:** Extract textual content from uploaded PDFs.
- **Text Chunking:** Divide extracted content into smaller, manageable sections.
- **Semantic Search:** Retrieve relevant document content using vector similarity search.
- **AI-Powered Question Answering:** Generate contextual answers using a locally hosted LLM.
- **Source Retrieval:** Display the text chunks used to generate answers.
- **Local LLM Integration:** Run Qwen2.5 locally through Ollama.
- **Full-Stack Architecture:** React frontend connected to a FastAPI backend.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, TypeScript |
| Frontend tooling | Vite |
| Styling | Tailwind CSS |
| Backend | Python, FastAPI |
| PDF Processing | PyMuPDF |
| Text Embeddings | Sentence Transformers |
| Embedding Model | all-MiniLM-L6-v2 |
| Vector Database | FAISS |
| LLM Runtime | Ollama |
| Language Model | Qwen2.5:3b |
| API Communication | HTTP / REST |

## System Architecture

```text
                  USER
                    |
                    v
           REACT FRONTEND
                    |
             Upload PDF
                    |
                    v
             FASTAPI BACKEND
                    |
                    v
              PDF LOADER
                    |
             Text Extraction
                    |
                    v
              TEXT CHUNKER
                    |
             Chunk Generation
                    |
                    v
          SENTENCE TRANSFORMERS
                    |
             Vector Embeddings
                    |
                    v
              FAISS INDEX
                    |
              Document Ready
                    |
        -------------------------
                    |
              USER QUESTION
                    |
                    v
             FASTAPI BACKEND
                    |
                    v
              EMBEDDING MODEL
                    |
                    v
             FAISS RETRIEVER
                    |
          Retrieve Top 5 Chunks
                    |
                    v
             OLLAMA + QWEN
                    |
             Answer Generation
                    |
                    v
             API RESPONSE
                    |
                    v
             REACT FRONTEND
                    |
             Answer + Sources
```

## RAG Pipeline

The application implements a basic Retrieval-Augmented Generation pipeline without using LangChain.

### 1. Document Loading

PyMuPDF extracts textual content from the uploaded PDF document.

### 2. Text Chunking

The extracted text is divided into smaller chunks to make retrieval more efficient.

Current configuration:

- Chunk size: 500
- Chunk overlap: 100

### 3. Embedding Generation

Sentence Transformers converts the text chunks into numerical vector representations using the `all-MiniLM-L6-v2` embedding model.

### 4. Vector Storage

FAISS (Facebook AI Similarity Search) creates and manages the vector index for efficient similarity-based retrieval.

### 5. Information Retrieval

When a user submits a question:

- The question is converted into an embedding.
- FAISS searches for semantically relevant document chunks.
- The top 5 relevant chunks are retrieved.

### 6. Answer Generation

The retrieved chunks are passed as context to Qwen2.5:3b, running locally through Ollama.

The model generates an answer using the retrieved document context.

The response includes the generated answer and retrieved source chunks.

---

## Project Structure

```text
PDFchat_web/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── index.css
│   │   ├── main.tsx
│   │   └── vite-env.d.ts
│   │
│   ├── package.json
│   └── vite.config.ts
│
├── backend/
│   ├── main.py
│   ├── uploads/
│   │
│   └── PDF_Expert/
│       └── src/
│           ├── pdf_loader.py
│           ├── text_chunker.py
│           ├── embedder.py
│           ├── vector_store.py
│           ├── retriever.py
│           └── generator.py
│
├── .gitignore
├── README.md
└── ...
```

## Installation and Setup

### Prerequisites

Make sure the following are installed:

- Python 3.10 or later
- Node.js and npm
- Git
- Ollama

### 1. Clone the Repository

```bash
git clone https://github.com/Sumeetdalai/PDFchatweb.git

cd PDFchat_web
```

### 2. Backend Setup

Create and activate a Python virtual environment:

```bash
python -m venv .venv

source .venv/bin/activate
```

Install the backend dependencies:

```bash
python -m pip install fastapi uvicorn python-multipart pymupdf sentence-transformers faiss-cpu numpy ollama
```

### 3. Configure Ollama

Install Ollama from:

https://ollama.com/

Download the model:

```bash
ollama pull qwen2.5:3b
```

Ensure the Ollama service is running before sending chat requests.

### 4. Start the Backend

From the project root:

```bash
python -m uvicorn backend.main:app --reload
```

The backend will be available at:

```text
http://localhost:8000
```

FastAPI documentation:

```text
http://localhost:8000/docs
```

### 5. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

---

## API Endpoints

The FastAPI backend currently exposes the following endpoints:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API welcome message |
| GET | `/health` | Backend health check |
| POST | `/api/upload` | Upload and process a PDF |
| POST | `/api/chat` | Ask questions about an uploaded PDF |

### Upload PDF

**Endpoint:**

```http
POST /api/upload
```

Accepts a PDF file using multipart form data.

Example successful response:

```json
{
  "message": "PDF uploaded and processed successfully",
  "document_id": "generated-document-id",
  "file_name": "document.pdf",
  "total_chunks": 78
}
```

### Chat with PDF

**Endpoint:**

```http
POST /api/chat
```

Request body:

```json
{
  "document_id": "generated-document-id",
  "question": "What is this document about?"
}
```

The response contains:

- Generated answer
- Retrieved source chunks

---

## Current Limitations

This project currently represents a foundational full-stack RAG application. Some features are planned for future development.

- **In-Memory Document Storage:** Document indexes are currently maintained in backend memory and are lost when the backend restarts.
- **Document Persistence:** Persistent storage for document indexes and metadata is not yet implemented.
- **Multi-Document Management:** The current workflow is centered around individual uploaded documents.
- **Advanced RAG:** Techniques such as reranking, hybrid search, and query transformation have not yet been implemented.
- **PDF Limitations:** The current extraction pipeline primarily handles text-based PDFs, not complete visual or multimodal document understanding.
- **Evaluation:** Systematic retrieval and answer-quality evaluation is still pending.
- **Deployment:** The application currently runs in a local development environment.

## Future Improvements

Potential enhancements include:

- Persistent document and vector storage.
- Multiple document uploads and document management.
- Chat history and session management.
- Retrieval accuracy evaluation.
- Improved hallucination handling.
- Hybrid search and reranking.
- Streaming LLM responses.
- Multimodal RAG for images, tables, and diagrams.
- Support for additional document formats.
- Cloud deployment and production optimization.

## Learning Objectives

This project was developed to understand and implement the fundamental components of Retrieval-Augmented Generation and full-stack AI application development.

Key concepts explored:

- Understanding the RAG architecture.
- Implementing document ingestion pipelines.
- Generating semantic embeddings.
- Building vector search systems using FAISS.
- Connecting a locally hosted LLM.
- Developing REST APIs using FastAPI.
- Integrating AI backends with React applications.
- Understanding the complete flow of a full-stack AI application.

## Author

**Sumeet Dalai**

Computer Science and Engineering Student  
KIIT University

GitHub: https://github.com/Sumeetdalai

---

*Built as a hands-on project to explore Retrieval-Augmented Generation, local LLMs, vector databases, and full-stack AI engineering.*

**Note:** This project is under active development. Features and architecture may evolve as new capabilities are introduced.
