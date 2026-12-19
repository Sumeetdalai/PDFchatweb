import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'

type IconName = 'logo' | 'file' | 'upload' | 'spark' | 'chat' | 'arrow' | 'lock' | 'back' | 'send' | 'check'

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    logo: <><path d="M12 2.8 21 8v8l-9 5.2L3 16V8z"/><path d="m3 8 9 5 9-5m-9 5v8m-4.5-15.6 9 5.1v4"/></>,
    file: <><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M8.5 12h7m-7 4h5"/></>,
    upload: <><path d="M12 16V4m-4 4 4-4 4 4M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/></>,
    spark: <><path d="M10 3l1.8 5.2L17 10l-5.2 1.8L10 17l-1.8-5.2L3 10l5.2-1.8L10 3Zm8 11 1 2.5 2.5 1-2.5 1L18 21l-1-2.5-2.5-1 2.5-1z"/></>,
    chat: <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.4-3.5A7.5 7.5 0 1 1 20 11.5ZM9 11.5h.1m3.4 0h.1m3.4 0h.1"/>,
    arrow: <path d="M7 17 17 7M7 7h10v10"/>,
    lock: <><rect x="6" y="10" width="12" height="10" rx="2"/><path d="M9 10V7a3 3 0 0 1 6 0v3m-3 4v2"/></>,
    back: <path d="m12 5-7 7 7 7m-7-7h14"/>,
    send: <path d="M12 19V5m-6 6 6-6 6 6"/>,
    check: <path d="m5 12 4 4L19 6"/>,
  }
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}

function DocumentArt() {
  return <svg aria-hidden="true" className="h-[100px] w-[210px]" viewBox="0 0 210 100" fill="none">
    <defs>
      <radialGradient id="glow"><stop stopColor="#4dfbd2" stopOpacity=".22"/><stop offset="1" stopColor="#4dfbd2" stopOpacity="0"/></radialGradient>
      <linearGradient id="paper" x1="81" y1="22" x2="133" y2="83" gradientUnits="userSpaceOnUse"><stop stopColor="#234940"/><stop offset="1" stopColor="#101b1b"/></linearGradient>
    </defs>
    <ellipse cx="105" cy="51" rx="91" ry="48" fill="url(#glow)"/>
    <ellipse cx="105" cy="51" rx="75" ry="33" stroke="#28443f" strokeDasharray="3 4"/>
    <ellipse cx="105" cy="51" rx="54" ry="25" stroke="#31544b"/>
    <path d="M17 51h176M105 7v86" stroke="#2e5047" strokeDasharray="2 5"/>
    <path d="M40 19v10m-5-5h10m125 46v10m-5-5h10m-12-57v6m-3-3h6M48 75v6m-3-3h6" stroke="#528576"/>
    <circle cx="33" cy="60" r="2.5" fill="#61edcd"/><circle cx="173" cy="37" r="2" fill="#61edcd"/><circle cx="144" cy="77" r="1.5" fill="#61edcd"/>
    <rect x="75" y="20" width="60" height="60" rx="15" fill="url(#paper)" stroke="#447b6c"/>
    <path d="M108 34H95a2 2 0 0 0-2 2v28a2 2 0 0 0 2 2h20a2 2 0 0 0 2-2V43z" stroke="#79f8d8" strokeWidth="1.7" strokeLinejoin="round"/>
    <path d="M108 34v9h9m-18 7h12m-12 5h12m-12 5h7" stroke="#79f8d8" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
}

const steps: { name: string; description: string; icon: IconName }[] = [
  { name: 'Upload a PDF', description: 'Drop in a report, research paper, or any text-based PDF.', icon: 'upload' },
  { name: 'Ask a question', description: 'Start with a summary or ask about a specific detail.', icon: 'chat' },
  { name: 'Find the source', description: 'Jump to the page behind each answer.', icon: 'file' },
]

const prompts = ['Summarize this document', 'What are the key takeaways?', 'Show me the main topics']
const sample = {
  name: 'The Future of Clean Energy.pdf',
  pages: [
    { number: 1, text: 'Clean Energy Outlook. Solar and wind deployment is expanding as installation costs fall. The report identifies grid capacity, long permitting timelines, and uneven access to financing as the main barriers to faster deployment.' },
    { number: 2, text: 'Energy storage helps match supply with demand. Lithium-ion batteries can shift daytime solar power into the evening, while pumped hydro and other long-duration technologies can cover longer gaps in generation. The right mix depends on regional resources and demand patterns.' },
    { number: 3, text: 'The report recommends upgrading transmission lines, streamlining permitting, and investing in workforce training. It also proposes tracking grid connection times and storage capacity to measure progress.' },
  ],
}
type DocumentData = typeof sample
type Message = { id: number; question: string; excerpts: DocumentData['pages']; overview: boolean }

const stopwords = new Set('what which where who how when why are was were the and about for does did say this that tell show me you can could would please explain give your pdf document with from have any into'.split(' '))
const words = (text: string) => (text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])
  .filter(word => word.length > 1 && !stopwords.has(word))
  .map(word => word.length > 4 ? word.replace(/(?:ing|es|s)$/, '') : word)

function findExcerpts(question: string, pages: DocumentData['pages']) {
  const overview = /summari[sz]|summary|takeaways|overview|main topics|about\??$/i.test(question)
  const terms = [...new Set(words(question))]
  const pageRequest = question.match(/\bpage\s+(\d+)\b/i)
  if (overview || pageRequest) {
    const selected = pageRequest ? pages.filter(page => page.number === Number(pageRequest[1])) : pages.filter(page => page.text).slice(0, 3)
    return { overview, excerpts: selected.filter(page => page.text).map(page => ({ ...page, text: excerpt(page.text) })) }
  }
  const candidates = pages.flatMap(page => {
    const sentences = page.text.match(/[^.!?]+(?:[.!?]+|$)/g) ?? []
    return sentences.map((sentence, i) => {
      const tokens = new Set(words(sentence))
      return { number: page.number, text: excerpt(sentences.slice(Math.max(0, i - 1), i + 2).join(' ')), score: terms.filter(term => tokens.has(term)).length }
    })
  }).filter(result => result.score > 0).sort((a, b) => b.score - a.score)
  const unique = new Map<number, DocumentData['pages'][number]>()
  for (const result of candidates) if (!unique.has(result.number)) unique.set(result.number, result)
  return { overview, excerpts: [...unique.values()].slice(0, 2) }
}

function excerpt(text: string) {
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length > 370 ? clean.slice(0, 367).replace(/\s+\S*$/, '') + '…' : clean
}

const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-mint px-5 text-sm font-bold text-[#081710] transition hover:bg-[#a6ffe9] disabled:cursor-not-allowed disabled:bg-[#31514a] disabled:text-[#e3f1ed]'
const secondary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line bg-panel px-4 text-sm font-semibold text-ink transition hover:border-[#538578] hover:bg-[#162320]'

export default function App() {
  const [doc, setDoc] = useState<DocumentData | null>(null)
  const [dragging, setDragging] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [question, setQuestion] = useState('')
  const [source, setSource] = useState<number | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const logEnd = useRef<HTMLDivElement>(null)
  const sourceDialog = useRef<HTMLDialogElement>(null)
  const returnFocus = useRef<HTMLButtonElement | null>(null)
  const isChat = !!doc

  useEffect(() => { title.current?.focus() }, [isChat])
  useEffect(() => {
    if (messages.length) logEnd.current?.scrollIntoView({ block: 'end' })
  }, [messages])
  useEffect(() => {
    if (source !== null && !sourceDialog.current?.open) sourceDialog.current?.showModal()
  }, [source])

  function enter(document: DocumentData) {
    setError('')
    setDoc(document)
    setQuestion('')
    setMessages([])
    setSource(null)
  }

  async function openPdf(file?: File) {
    if (!file || busy) return
    setError('')
    if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') return setError('Choose a PDF file to continue.')
    if (file.size > 25 * 1024 * 1024) return setError('This PDF is over 25 MB. Choose a smaller file.')
    setBusy(true)
    try {
      const [pdfjs, worker, buffer] = await Promise.all([import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url'), file.arrayBuffer()])
      pdfjs.GlobalWorkerOptions.workerSrc = worker.default
      const task = pdfjs.getDocument({ data: buffer, isEvalSupported: false })
      try {
        const pdf = await task.promise
        const pages: DocumentData['pages'] = []
        for (let n = 1; n <= pdf.numPages; n++) {
          const page = await pdf.getPage(n)
          const content = await page.getTextContent()
          pages.push({ number: n, text: content.items.map(item => 'str' in item ? item.str + (item.hasEOL ? '\n' : ' ') : '').join('').trim() })
        }
        if (pages.some(page => page.text)) enter({ name: file.name, pages })
        else setError('No selectable text was found. Try a text-based PDF rather than a scan.')
      } finally { await task.destroy() }
    } catch {
      setError("This PDF couldn’t be opened. It may be damaged or password-protected.")
    } finally { setBusy(false) }
  }

  function ask(text: string) {
    if (!doc || !text.trim()) return
    const clean = text.trim()
    setMessages(old => [...old, { id: old.length + 1, question: clean, ...findExcerpts(clean, doc.pages) }])
    setQuestion('')
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    ask(question)
  }

  return <div className="flex min-h-svh flex-col">
    <header className="border-b border-line bg-base">
      <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-10">
        <div className="flex items-center gap-3 font-display text-[22px] font-bold tracking-tight">
          <span className="grid size-9 place-items-center rounded-[9px] bg-mint text-[#081710]"><Icon name="logo" size={22}/></span>
          <span>Doc<span className="text-mint">Query</span></span>
        </div>
        {doc ? <button className={secondary} onClick={() => { setDoc(null); setMessages([]) }}><Icon name="back" size={16}/> New PDF</button>
          : <button className={secondary} disabled={busy} onClick={() => enter(sample)}><Icon name="file" size={16}/> Try a sample <Icon name="arrow" size={14}/></button>}
      </div>
    </header>

    {!doc ? <main className="relative isolate grow overflow-hidden px-5 pb-12 sm:px-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[610px] bg-[linear-gradient(#7effd40c_1px,transparent_1px),linear-gradient(90deg,#7effd40c_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_at_50%_22%,black,transparent_73%)]"/>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-20 h-[570px] bg-[radial-gradient(ellipse_at_50%_20%,#142725,transparent_64%)]"/>
      <div className="mx-auto max-w-[1000px] pt-11 text-center sm:pt-[54px]">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#2b5349] bg-[#142824] px-3 py-1.5 font-mono text-xs font-medium tracking-[.12em] text-mint"><Icon name="spark" size={15}/> INTERACTIVE PDF ASSISTANT</span>
        <h1 ref={title} tabIndex={-1} className="mt-4 font-display text-[clamp(2.7rem,7vw,5.1rem)] leading-[.99] font-bold tracking-[-.067em] outline-none">Don’t just read.<br/><span className="text-mint">Ask your PDF.</span></h1>
        <p className="mx-auto mt-5 max-w-[470px] text-base leading-7 text-muted">Turn any text-based PDF into a conversation. Ask questions and go straight to the pages that matter.</p>
      </div>

      <section aria-label="Upload a PDF" className="mx-auto mt-7 max-w-[640px] rounded-[18px] border border-[#2a3f3b] bg-[#101718] p-2.5 shadow-[0_12px_60px_#0005] sm:p-3">
        <div onDragOver={event => { event.preventDefault(); setDragging(true) }} onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false) }} onDrop={event => { event.preventDefault(); setDragging(false); void openPdf(event.dataTransfer.files[0]) }} className={`flex flex-col items-center rounded-[12px] border border-dashed px-4 pt-3 pb-4 text-center transition ${dragging ? 'border-mint bg-[#1b332c]' : 'border-[#3a5e55] bg-[radial-gradient(ellipse_at_top,#192a27,#101718_74%)]'}`}>
          <DocumentArt/>
          <h2 className="font-display text-[23px] leading-7 font-bold tracking-[-.035em]">Drop your PDF here</h2>
          <p className="mt-1 text-sm text-muted">or choose a file from your device</p>
          <input type="file" ref={input} accept=".pdf,application/pdf" className="hidden" onChange={event => { void openPdf(event.target.files?.[0]); event.target.value = '' }}/>
          <button type="button" disabled={busy} className={`${primary} mt-4`} onClick={() => input.current?.click()}><Icon name="upload" size={17}/>{busy ? 'Reading PDF…' : 'Choose PDF'}</button>
          <p className="mt-3 font-mono text-xs font-medium tracking-[.055em] text-muted">PDF ONLY <span className="mx-1.5 text-mint">·</span> UP TO 25 MB</p>
          {error && <p role="alert" className="mt-3 text-sm text-[#ffadad]">{error}</p>}
        </div>
      </section>
      <p className="mt-3 flex items-center justify-center gap-1.5 text-sm text-muted"><Icon name="lock" size={16}/> Your PDF stays in this browser.</p>

      <section aria-labelledby="steps-title" className="mx-auto mt-9 max-w-[1000px]">
        <div className="mb-4 flex items-center gap-4"><span className="h-px grow bg-line"/><h2 id="steps-title" className="font-mono text-xs font-semibold tracking-[.19em] text-muted">HOW IT WORKS</h2><span className="h-px grow bg-line"/></div>
        <ol className="grid gap-3 sm:grid-cols-3">
          {steps.map((step, i) => <li key={step.name} className="relative rounded-xl border border-line bg-panel p-4">
            <div className="mb-2.5 grid size-9 place-items-center rounded-lg border border-[#29493f] bg-[#162723] text-mint"><Icon name={step.icon} size={17}/></div>
            <span className="absolute top-4 right-4 font-mono text-xs font-medium tracking-wider text-muted">0{i + 1}</span>
            <h3 className="font-display text-[17px] font-bold leading-6">{step.name}</h3>
            <p className="mt-1 text-sm leading-5 text-muted">{step.description}</p>
          </li>)}
        </ol>
      </section>
    </main> : <main className="mx-auto grid w-full max-w-[1120px] grow content-start gap-4 px-4 py-6 sm:px-8 md:grid-cols-[258px_minmax(0,1fr)] md:py-10">
      <aside className="self-start rounded-2xl border border-line bg-panel p-4">
        <p className="font-mono text-xs font-semibold tracking-[.15em] text-muted">CURRENT DOCUMENT</p>
        <div className="mt-4 flex min-w-0 items-start gap-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#17342d] text-mint"><Icon name="file"/></div>
          <div className="min-w-0"><p className="font-semibold break-all">{doc.name}</p><p className="mt-1 text-sm text-muted">{doc.pages.length} {doc.pages.length === 1 ? 'page' : 'pages'}</p></div>
        </div>
        <div className="mt-4 flex items-center gap-2 border-t border-line pt-3 text-sm text-mint"><Icon name="check" size={17}/> Ready to chat</div>
      </aside>
      <section aria-labelledby="chat-title" className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-panel">
        <div className="flex items-center gap-3 border-b border-line px-4 py-3 sm:px-6">
          <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-mint text-[#081710]"><Icon name="spark"/></div>
          <div><h1 ref={title} tabIndex={-1} id="chat-title" className="font-display text-lg font-bold outline-none">Document chat</h1><p className="text-sm text-muted">Searches your PDF for relevant passages</p></div>
        </div>
        <div role="log" aria-label="Conversation" className="h-[clamp(290px,52vh,570px)] overflow-y-auto px-4 py-5 sm:px-6">
          {!messages.length ? <div className="flex min-h-full flex-col items-center justify-center py-3 text-center">
            <div className="mb-4 grid size-14 place-items-center rounded-2xl border border-[#30574a] bg-[#17322c] text-mint"><Icon name="chat" size={26}/></div>
            <h2 className="font-display text-2xl font-bold">What would you like to know?</h2>
            <p className="mt-2 text-sm text-muted">Ask a question or start with one of these prompts.</p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">{prompts.map(prompt => <button key={prompt} className={secondary} onClick={() => ask(prompt)}>{prompt}</button>)}</div>
          </div> : <div className="space-y-5">
            {messages.map(message => <article key={message.id} className="space-y-4">
              <div className="ml-auto w-fit max-w-[90%] rounded-2xl rounded-tr-sm border border-[#365b51] bg-[#182e28] px-4 py-3 text-sm break-words"><span className="sr-only">You: </span>{message.question}</div>
              <div className="flex items-start gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#19392f] text-mint"><Icon name="spark" size={17}/></span>
                <div className="min-w-0 space-y-3 rounded-2xl rounded-tl-sm border border-line bg-base px-4 py-3 text-sm leading-6 break-words">
                  <p>{message.excerpts.length ? (message.overview ? 'Here’s a quick look at the opening pages:' : 'Here are the most relevant passages I found:') : 'I couldn’t find a matching passage. Try a more specific term from the PDF or ask about a page number.'}</p>
                  {message.excerpts.map(passage => <div key={passage.number}>
                    <blockquote className="border-l-2 border-[#3c6c5d] pl-3 text-muted">{passage.text}</blockquote>
                    <button className="mt-1 inline-flex min-h-11 items-center gap-2 rounded-md px-2 text-sm font-semibold text-mint hover:bg-[#182e28]" onClick={event => { returnFocus.current = event.currentTarget; setSource(passage.number) }}><Icon name="file" size={15}/> Page {passage.number}<Icon name="arrow" size={13}/></button>
                  </div>)}
                </div>
              </div>
            </article>)}
            <div ref={logEnd}/>
          </div>}
        </div>
        <div className="border-t border-line px-4 py-3 sm:px-6">
          <form className="flex items-center gap-2 rounded-xl border border-line bg-base p-1.5" onSubmit={submit}>
            <input aria-label="Ask about your PDF" maxLength={500} className="min-h-11 min-w-0 grow rounded-md px-3 text-sm text-ink placeholder:text-muted" placeholder="Ask anything about your PDF…" value={question} onChange={event => setQuestion(event.target.value)}/>
            <button aria-label="Send question" className={`${primary} size-11 shrink-0 !px-0`} disabled={!question.trim()}><Icon name="send"/></button>
          </form>
          <p className="mt-2 text-center text-sm text-muted">Local chat · Answers are excerpts, not AI-generated.</p>
        </div>
      </section>
      <dialog ref={sourceDialog} onClose={() => { setSource(null); returnFocus.current?.focus() }} className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-xl rounded-2xl border border-line bg-panel p-5 text-ink backdrop:bg-black/75" aria-labelledby="source-title">
        <div className="flex items-center justify-between gap-3"><h2 id="source-title" className="font-display text-xl font-bold">Page {source}</h2><button className={secondary} autoFocus onClick={() => sourceDialog.current?.close()}>Close</button></div>
        <p className="mt-2 text-sm break-all text-muted">{doc.name}</p>
        <p className="mt-4 max-h-[55vh] overflow-y-auto border-t border-line pt-4 text-sm leading-6 break-words whitespace-pre-line">{doc.pages.find(page => page.number === source)?.text}</p>
      </dialog>
    </main>}

    <footer className="border-t border-line bg-base">
      <div className="mx-auto flex min-h-[62px] max-w-[1280px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3 text-sm text-muted sm:px-10">
        <span className="flex items-center gap-2"><span className="text-mint"><Icon name="logo" size={16}/></span> DocQuery <span aria-hidden="true">/</span> PDF workspace</span>
        <span className="flex items-center gap-2 font-mono text-xs font-medium tracking-[.1em]"><span className="size-1.5 rounded-full bg-mint"/> LOCAL SESSION</span>
      </div>
    </footer>
  </div>
}
