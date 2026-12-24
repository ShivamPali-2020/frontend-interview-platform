import { useLiveQuery } from 'dexie-react-hooks'
import { motion } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useAsk } from '../ai/ask'
import type { Message } from '../ai/config'
import { material, reportQuestion, SCORES, turns, withAnswer, type Report } from '../ai/interview'
import { Presence } from '../ai/Presence'
import { price, Problem, Thinking } from '../ai/ui'
import { useMic, useSpeaker } from '../ai/voice'
import { Code, List, Rich } from '../Case'
import { deleteInterview, getInterview, saveInterview, type Interview } from '../db'
import { Editor } from '../Editor'
import { hue } from '../Scene'

export default function InterviewPage() {
  const id = Number(useParams().id)
  const interview = useLiveQuery(async () => (await getInterview(id)) ?? null, [id])
  if (interview === undefined) return null
  if (!interview) return <p className="p-6 text-muted">That interview does not exist.</p>
  return (
    <div style={hue(interview.topic)} className="lg:h-full">
      {interview.endedAt ? <ReportPage interview={interview} /> : <Room interview={interview} />}
    </div>
  )
}

/** Runs once when the page opens. In development React mounts twice, and a second question would cost money. */
function useOnOpen(start: () => void) {
  useEffect(() => {
    const timer = setTimeout(start)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

function Room({ interview }: { interview: Interview }) {
  const { id, provider, topic, level, minutes, byVoice, voice, accent, system, messages, cost } = interview
  const navigate = useNavigate()
  // As if the call had begun `used` milliseconds ago.
  const [start] = useState(() => Date.now() - interview.used)
  const [draft, setDraft] = useState('')
  const ai = useAsk()
  const mic = useMic(accent, setDraft)
  const speaker = useSpeaker(voice, () => draft || mic.start())
  const answered = messages.at(-1)!.role === 'user'
  const said = turns(messages)

  async function reply(history: Message[]) {
    speaker.hush()
    const answer = await ai.run({ provider, task: 'interview', system, messages: history }, (text) => byVoice && speaker.say(text, false))
    if (!answer) return speaker.hush()
    if (byVoice) speaker.say(answer.text, true)
    await saveInterview(id, { messages: [...history, { role: 'assistant', content: answer.content }], used: Date.now() - start, cost: cost + answer.cost })
  }
  useOnOpen(() => answered && void reply(messages))

  function send() {
    if (!draft.trim() || answered) return
    const used = Date.now() - start
    const history = withAnswer(interview, draft, used)
    mic.stop()
    setDraft('')
    void saveInterview(id, { messages: history, used })
    void reply(history)
  }

  function talk() {
    if (mic.listening) return mic.stop()
    speaker.hush()
    mic.start(draft)
  }

  async function end() {
    const spoke = draft.trim() || said.some((turn) => turn.who === 'You')
    if (!confirm(spoke ? 'End the call and get your report?' : 'You have not answered yet. Leave the call and delete it?')) return
    mic.stop()
    speaker.hush()
    ai.stop()
    if (!spoke) {
      await deleteInterview(id)
      return navigate('/interview')
    }
    const used = Date.now() - start
    await saveInterview(id, { messages: draft.trim() && !answered ? withAnswer(interview, draft, used) : messages, used, endedAt: Date.now() })
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] lg:h-full lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
      <section aria-label="Interview" className="flex min-h-0 flex-col lg:border-r lg:border-line">
        <header className="relative flex h-14 shrink-0 items-center gap-4 border-b border-line px-5 text-sm sm:px-8">
          <h1 className="mr-auto"><span className="text-accent">{topic}</span>, {level.toLowerCase()} level</h1>
          <Clock start={start} minutes={minutes} />
          <button className="btn" onClick={end}>End the call</button>
        </header>
        <Transcript said={said} writing={answered ? ai.text : ''} waiting={ai.busy} />
        <div className="border-t border-line bg-panel px-5 py-4 sm:px-8">
          {ai.error ? (
            <Problem error={ai.error} onRetry={() => reply(messages)} />
          ) : (
            <Presence state={ai.busy && !ai.text ? 'Thinking' : speaker.speaking || ai.busy ? 'Speaking' : mic.listening ? 'Listening' : 'Your turn'} />
          )}
          <textarea
            aria-label="Your answer"
            rows={4}
            className="field mt-3 w-full resize-y bg-canvas text-base"
            placeholder={byVoice ? 'Your words appear here while you speak. Correct them before you send.' : 'Write as you would speak.'}
            value={draft}
            onChange={(e) => {
              mic.stop()
              setDraft(e.target.value)
            }}
            onKeyDown={(e) => e.key === 'Enter' && (e.metaKey || e.ctrlKey) && send()}
          />
          {mic.problem && <p role="alert" className="mt-1 text-sm text-fail">{mic.problem}</p>}
          <div className="mt-2 flex justify-end gap-2">
            {byVoice && <button className="btn mr-auto" disabled={answered} onClick={talk}>{mic.listening ? 'Pause the microphone' : speaker.speaking ? 'Interrupt and answer' : 'Speak'}</button>}
            <button className="btn-primary" disabled={!draft.trim() || answered} onClick={send}>Send answer ⌘↵</button>
          </div>
        </div>
      </section>
      <section aria-label="Shared editor" className="flex h-[60vh] min-h-0 flex-col max-lg:border-t max-lg:border-line lg:h-auto">
        <p className="flex min-h-14 shrink-0 items-center border-b border-line px-5 text-sm text-muted">Shared editor for code or notes. It goes along with your next answer. Nothing runs here.</p>
        <Editor value={interview.code} language="typescript" onChange={(code) => void saveInterview(id, { code })} onRun={send} />
      </section>
    </div>
  )
}

function Clock({ start, minutes }: { start: number; minutes: number }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  const seconds = Math.max(0, Math.floor((now - start) / 1000))
  const part = Math.min(1, seconds / (minutes * 60))
  return (
    <>
      <span className={`tabular-nums ${part < 1 ? 'text-muted' : 'text-accent'}`}>
        {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')} of {minutes}:00{part === 1 && ', time is up'}
      </span>
      <span aria-hidden className="absolute inset-x-0 -bottom-px h-0.5 origin-left bg-accent transition-transform duration-1000 ease-linear" style={{ transform: `scaleX(${part})` }} />
    </>
  )
}

function Transcript({ said, writing, waiting }: { said: ReturnType<typeof turns>; writing: string; waiting: boolean }) {
  const bottom = useRef<HTMLDivElement>(null)
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: 'end' })
  }, [said.length, writing])
  const lines = writing ? [...said, { who: 'Interviewer', text: writing, code: undefined }] : said
  return (
    <div className="min-h-[40vh] flex-1 space-y-6 overflow-auto px-5 py-8 sm:px-8 lg:min-h-0" aria-live="polite" aria-busy={!!writing}>
      {!lines.length && waiting && (
        <div className="grid h-full place-content-center justify-items-center gap-3 text-muted">
          <Presence state="Thinking" big silent />
          Your interviewer is preparing the first question
        </div>
      )}
      {lines.map(({ who, text, code }, i) => (
        <motion.div key={i} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 180, damping: 24 }}>
          {who === 'You' ? (
            <div className="max-w-prose border-l-2 border-line pl-4 text-muted">
              <p className="whitespace-pre-wrap">{text}</p>
              {code !== undefined && <p className="mt-1 text-sm text-faint">You also changed the editor.</p>}
            </div>
          ) : (
            <p className={`max-w-prose font-display leading-snug font-medium text-pretty transition-[font-size,color] duration-300 ${i === lines.length - 1 ? 'text-2xl' : 'text-lg text-muted'}`}>{text}</p>
          )}
        </motion.div>
      ))}
      <div ref={bottom} />
    </div>
  )
}

function ReportPage({ interview }: { interview: Interview }) {
  const { id, provider, topic, level, startedAt, used, report, messages, cost } = interview
  const navigate = useNavigate()
  const ai = useAsk()

  async function write() {
    const answer = await ai.run(reportQuestion(interview))
    if (answer) await saveInterview(id, { report: JSON.parse(answer.text) as Report, cost: cost + answer.cost })
  }
  useOnOpen(() => report || void write())

  async function remove() {
    if (!confirm('Delete this interview and its report?')) return
    await deleteInterview(id)
    navigate('/interview')
  }

  return (
    <div className="mx-auto max-w-4xl space-y-14 px-5 py-12">
      <header>
        <p className="text-sm text-accent">{topic}, {level.toLowerCase()} level</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">{report?.verdict ?? 'Your report'}</h1>
        {report && <p className="mt-4 max-w-prose text-[1.06rem] leading-relaxed"><Rich text={report.summary} /></p>}
        {ai.busy && <div className="mt-5 space-y-2"><Thinking label="Reading the whole conversation" /><p className="text-sm text-faint">This can take a minute or two. Keep the page open.</p></div>}
        {ai.error && <div className="mt-5"><Problem error={ai.error} onRetry={write} /></div>}
      </header>
      {report && <Findings report={report} />}
      <Fold title="Transcript">
        <div className="space-y-4">
          {turns(messages).map((turn, i) => (
            <div key={i} className="max-w-prose">
              <p className="text-sm text-faint">{turn.who}</p>
              <p className={`whitespace-pre-wrap ${turn.who === 'You' ? 'text-muted' : ''}`}>{turn.text}</p>
              {turn.code !== undefined && <div className="mt-2"><Code>{turn.code}</Code></div>}
            </div>
          ))}
        </div>
      </Fold>
      <footer className="flex flex-wrap items-center gap-3 border-t border-line pt-6 text-sm">
        <p className="mr-auto text-muted">{new Date(startedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}, {Math.max(1, Math.round(used / 60_000))} min, {price(cost)}{provider === 'gemini' && ', or nothing without billing'}</p>
        <button className="btn" onClick={remove}>Delete</button>
        <Link to="/interview" className="btn-primary">New interview</Link>
      </footer>
    </div>
  )
}

const Heading = ({ children }: { children: ReactNode }) => <h2 className="mb-5 font-display text-2xl font-semibold tracking-tight">{children}</h2>

const Fold = ({ title, children }: { title: ReactNode; children: ReactNode }) => (
  <details className="group border-t border-line last:border-b">
    <summary className="flex cursor-pointer items-baseline gap-4 py-4 font-display text-lg font-medium marker:content-none hover:text-accent">
      <span className="mr-auto">{title}</span>
      <span aria-hidden className="text-faint transition-transform group-open:rotate-45">+</span>
    </summary>
    <div className="pb-6">{children}</div>
  </details>
)

function Findings({ report }: { report: Report }) {
  return (
    <>
      <section className="grid gap-x-10 gap-y-7 sm:grid-cols-2" aria-label="Scores">
        {(Object.keys(SCORES) as (keyof typeof SCORES)[]).map((key, i) => {
          const { score, why } = report.scores[key]
          return (
            <div key={key}>
              <p className="flex justify-between"><span className="font-medium">{SCORES[key]}</span><span className="text-muted tabular-nums">{score} of 5</span></p>
              <div aria-hidden className="my-2 flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <span key={n} className="h-1.5 flex-1 overflow-hidden rounded-full bg-raised">
                    {n <= Number(score) && <motion.span className="block h-full origin-left bg-accent" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.15 * i + 0.1 * n, duration: 0.25 }} />}
                  </span>
                ))}
              </div>
              <p className="text-sm text-muted"><Rich text={why} /></p>
            </div>
          )
        })}
      </section>

      <section>
        <Heading>Question by question</Heading>
        {report.questions.map((q) => (
          <Fold key={q.question} title={<Rich text={q.question} />}>
            <dl className="max-w-prose space-y-4 leading-relaxed">
              {([['You said', q.said], ['What was strong', q.good], ['What was missing', q.missing]] as const).map(([label, text]) => text && (
                <div key={label}><dt className="text-sm text-muted">{label}</dt><dd><Rich text={text} /></dd></div>
              ))}
              <div className="rounded-xl border border-accent/40 bg-accent/10 p-4"><dt className="text-sm text-accent">A stronger answer</dt><dd><Rich text={q.better} /></dd></div>
            </dl>
          </Fold>
        ))}
      </section>

      {report.missed.length > 0 && (
        <section>
          <Heading>Concepts you missed</Heading>
          <dl className="max-w-prose divide-y divide-line border-y border-line">
            {report.missed.map((m) => (
              <div key={m.concept} className="py-3"><dt className="font-medium"><Rich text={m.concept} /></dt><dd className="text-muted"><Rich text={m.explanation} /></dd></div>
            ))}
          </dl>
        </section>
      )}

      <section>
        <Heading>What to do next</Heading>
        <List items={report.improve} />
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {report.revise.map((r) => {
            const place = material.find((m) => m.path === r.link)
            const inside = (
              <>
                <span className="font-medium">{place?.title ?? r.topic}</span>
                <span className="mt-0.5 block text-sm text-muted"><Rich text={r.why} /></span>
              </>
            )
            const box = 'block h-full rounded-xl border border-line bg-panel px-4 py-3'
            return <li key={r.topic}>{place ? <Link to={place.path} className={`${box} transition-colors hover:border-accent`}>{inside}</Link> : <div className={box}>{inside}</div>}</li>
          })}
        </ul>
      </section>
    </>
  )
}
