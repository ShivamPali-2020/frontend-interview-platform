import { useLiveQuery } from 'dexie-react-hooks'
import { motion } from 'motion/react'
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Note, Stamp, tiltOf } from '@/design/board'
import { Code, List, Rich } from '@/design/Text'
import { useAsk } from '@/features/ai/ask'
import { PROVIDERS, type Answer, type Message } from '@/features/ai/config'
import { price, Problem, Thinking, Written } from '@/features/ai/ui'
import { patience, useMic, useSpeaker } from '@/features/ai/voice'
import { CodeBlock } from '@/lab/Editor'
import type { Files } from '@/lib/content'
import { deleteInterview, getInterview, saveInterview, type Interview } from '@/lib/db'
import { cardOf, tracks } from '@/lib/registry'
import { Desk } from './Desk'
import { below, given, news, nextLook, reportQuestion, SCORES, speech, turns, withTurn, type Report } from './interview'
import { Presence } from './Presence'
import { interviewerName, ROUNDS, screenOf } from './rounds'
import type { Drawing } from './Whiteboard'

const Picture = lazy(async () => ({ default: (await import('./Whiteboard')).Picture }))

export default function InterviewPage() {
  const id = Number(useParams().id)
  const interview = useLiveQuery(async () => (await getInterview(id)) ?? null, [id])
  if (interview === undefined) return null
  if (!interview) return <p className="p-6 text-muted">That interview does not exist.</p>
  return (
    <div data-note={ROUNDS[interview.topic].colour}>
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
  const { id, provider, topic, minutes, byVoice, handsFree, voice, accent, system, messages, watch } = interview
  const navigate = useNavigate()
  // As if the call had begun `used` milliseconds ago.
  const [start] = useState(() => Date.now() - interview.used)
  const [draft, setDraft] = useState('')
  const [drawing, setDrawing] = useState<Drawing>()
  const ai = useAsk()
  // Looks run beside the conversation. A failed one is nobody's problem, and your answer stops it.
  const eyes = useAsk()
  const lastTurn = useRef(Date.now())
  const interrupted = useRef(false)
  const output = useRef('')
  const live = (now: Interview) => ({ ...now, output: output.current })
  // Hands-free: when your answer goes out by itself, and whether you worked on the screen since the last question.
  const [due, setDue] = useState<number>()
  const working = useRef(false)
  /** Your answer is on its way, and the interviewer has not said anything yet. */
  const sent = useRef(false)
  const mic = useMic(accent, hear)
  const speaker = useSpeaker(voice, () => (interrupted.current || !draft) && listen())
  const answered = messages.at(-1)!.role === 'user'
  const goesOut = handsFree && mic.listening && !answered ? due : undefined
  const said = turns(messages)
  const task = messages.flatMap((m) => given(m).task ?? []).at(-1)

  function write(text: string) {
    eyes.stop()
    setDraft(text)
  }

  function hear(text: string) {
    // You went on before the interviewer said anything, so it is still your turn.
    if (sent.current) {
      sent.current = false
      ai.stop()
      void saveInterview(id, ({ messages }) => (messages.at(-1)!.role === 'user' ? { messages: messages.slice(0, -1) } : {}))
    }
    write(text)
    setDue(Date.now() + 1000 * patience(text, working.current))
  }

  function listen() {
    setDue(undefined)
    mic.start(draft)
  }

  /** Nobody is done while they draw or type. The mouse reports every step, so the time moves only now and then. */
  function work() {
    working.current = true
    setDue((due) => (due && due < Date.now() + 7500 ? Date.now() + 8000 : due))
  }

  /** Nothing may wait between the arrival of an answer and this, or an answer of yours could get lost. */
  function save(history: Message[], answer: Answer, quiet = false) {
    const message: Message = { role: 'assistant', content: answer.content }
    const { board, editor } = quiet || screenOf(topic) === 'project' ? {} : given(message)
    if (board) setDrawing({ text: board })
    lastTurn.current = Date.now()
    if (!quiet) working.current = false
    return saveInterview(id, ({ code, cost }) => ({ messages: [...history, message], used: Date.now() - start, cost: cost + answer.cost, code: editor ? below(code, editor) : code }))
  }

  async function reply(history: Message[]) {
    speaker.hush()
    interrupted.current = false
    const answer = await ai.run({ provider, task: 'interview', system, messages: history }, (text) => {
      if (sent.current) mic.stop()
      sent.current = false
      if (byVoice) speaker.say(speech(text), false)
    })
    if (!answer) return speaker.hush()
    if (byVoice) speaker.say(speech(answer.text), true)
    await save(history, answer)
  }
  useOnOpen(() => answered && void reply(messages))

  /** The interviewer looks at your screen while you work. Mostly, they say nothing. */
  async function look() {
    // Without waiting for anything first, so that an answer of yours always stops it.
    const history = withTurn(live(interview), draft, Date.now() - start, { quiet: true })
    const answer = await eyes.run({ provider, task: 'look', system, messages: history })
    if (!answer) return
    const remark = speech(answer.text)
    if (byVoice && remark) {
      interrupted.current = mic.listening
      mic.stop()
      speaker.hush()
      speaker.say(remark, true)
    }
    await save(history, answer, true)
  }
  // Every key, line and word renders this again, so the time runs only while nothing happens.
  useEffect(() => {
    if (!watch || answered || goesOut || ai.busy || speaker.speaking || eyes.busy || eyes.error || Date.now() - start > minutes * 60_000) return
    const wait = nextLook(live(interview), Date.now() - lastTurn.current)
    if (wait === undefined) return
    const timer = setTimeout(look, wait)
    return () => clearTimeout(timer)
  })

  async function send(text = draft, pause?: number) {
    if (!text.trim() || answered) return
    eyes.stop()
    // After a pause, the microphone stays on until the interviewer talks, in case you go on.
    if (!pause) mic.stop()
    setDue(undefined)
    setDraft('')
    sent.current = true
    const used = Date.now() - start
    let history: Message[] | undefined
    // A second click finds your answer at the end, and adds nothing.
    await saveInterview(id, (now) => (now.messages.at(-1)!.role === 'user' ? {} : { messages: (history = withTurn(live(now), text, used, { pause })), used }))
    if (history && sent.current) void reply(history)
  }
  useEffect(() => {
    if (!goesOut) return
    const timer = setTimeout(() => send(draft, patience(draft, working.current)), goesOut - Date.now())
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goesOut, draft])

  function talk() {
    if (mic.listening) return mic.stop()
    speaker.hush()
    listen()
  }

  async function end() {
    const now = live((await getInterview(id))!)
    const worked = said.some((turn) => turn.who === 'You') || news(now).length > 0
    if (!confirm(worked || draft.trim() ? 'End the call and get your report?' : 'You have not answered yet. Leave the call and delete it?')) return
    mic.stop()
    speaker.hush()
    ai.stop()
    eyes.stop()
    if (!worked && !draft.trim()) {
      await deleteInterview(id)
      return navigate('/interview')
    }
    // Whatever you said or changed last belongs into the report, too.
    const used = Date.now() - start
    const last = draft.trim() || news(now).length ? withTurn(now, draft, used, { quiet: !draft.trim() }) : now.messages
    await saveInterview(id, { messages: last, used, endedAt: Date.now() })
  }

  return (
    <div data-full className={`workspace ${screenOf(topic) === 'editor' ? 'lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]' : 'lg:grid-cols-[minmax(0,4fr)_minmax(0,9fr)]'}`}>
      <section aria-label="Interview" className="sheet flex min-h-0 flex-col overflow-hidden">
        <header className="relative flex min-h-14 shrink-0 items-center gap-4 border-b-[1.5px] border-line px-5 text-sm">
          <h1 className="title mr-auto text-lg">{topic}</h1>
          <Clock start={start} minutes={minutes} />
          <button className="btn shrink-0" onClick={end}>End the call</button>
        </header>
        {task && (
          <details open className="group max-h-[45%] shrink-0 overflow-auto border-b-[1.5px] border-line px-5 text-sm leading-relaxed">
            <summary className="sticky top-0 z-1 flex bg-panel py-3 text-base font-bold marker:content-none hover:text-accent">
              <span className="mr-auto">Your task</span>
              <span aria-hidden className="text-faint transition-transform group-open:rotate-45">+</span>
            </summary>
            <div className="pb-4"><Written text={task} /></div>
          </details>
        )}
        <Transcript name={interviewerName(interview)} said={said} writing={answered ? speech(ai.text) : ''} waiting={ai.busy} />
        <div className="border-t-[1.5px] border-line px-5 py-4">
          {ai.error ? (
            <Problem error={ai.error} onRetry={() => reply(messages)} />
          ) : (
            <div className="flex items-center justify-between gap-4">
              <div>
                <Presence state={ai.busy && !ai.text ? 'Thinking' : speaker.speaking || ai.busy ? 'Speaking' : mic.listening ? 'Listening' : 'Your turn'} />
                {ai.busy && !ai.text && <Late>The AI is slow at the moment. Your answer is saved.</Late>}
              </div>
              <button className="btn shrink-0" disabled={answered} onClick={() => send(`${draft} Can you give me a hint?`)}>Ask for a hint</button>
            </div>
          )}
          <textarea
            aria-label="Your answer"
            rows={4}
            className="field mt-3 w-full resize-y text-base"
            placeholder={byVoice ? 'Your words appear here while you speak. You can correct them.' : 'Write as you would speak.'}
            value={draft}
            onChange={(e) => {
              mic.stop()
              write(e.target.value)
            }}
            onKeyDown={(e) => e.key === 'Enter' && (e.metaKey || e.ctrlKey) && send()}
          />
          {mic.problem && <p role="alert" className="mt-1 text-sm text-fail">{mic.problem}</p>}
          <div className="mt-2 flex flex-wrap justify-end gap-2">
            {byVoice && <button className="btn mr-auto" disabled={answered} onClick={talk}>{mic.listening ? 'Pause the microphone' : speaker.speaking ? 'Interrupt and answer' : 'Speak'}</button>}
            <SendButton due={goesOut} disabled={!draft.trim() || answered} onWait={() => setDue(undefined)} onSend={() => send()} />
          </div>
          {byVoice && (
            <label className="mt-3 flex w-fit items-center gap-2 text-sm text-muted">
              <input
                type="checkbox"
                className="accent-accent"
                checked={!!handsFree}
                onChange={(e) => {
                  setDue(undefined)
                  void saveInterview(id, { handsFree: e.target.checked })
                }}
              />
              Send my answer when I stop talking
            </label>
          )}
        </div>
      </section>
      <Desk interview={interview} drawing={drawing} looking={eyes.busy} speaking={speaker.speaking} onOutput={(text) => void (output.current = text)} onWork={work} onRun={() => send()} />
    </div>
  )
}

/** Appears when an answer takes so long that you could think the call is broken. */
function Late({ children }: { children: ReactNode }) {
  const [late, setLate] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setLate(true), 12_000)
    return () => clearTimeout(timer)
  }, [])
  return late && <p role="status" className="text-sm text-faint">{children}</p>
}

const COUNTDOWN = 3

/** Before an answer goes out by itself, the button counts down. */
function SendButton({ due, disabled, onWait, onSend }: { due?: number; disabled: boolean; onWait: () => void; onSend: () => void }) {
  const [left, setLeft] = useState(Infinity)
  useEffect(() => {
    const tick = () => setLeft(due ? Math.max(1, Math.ceil((due - Date.now()) / 1000)) : Infinity)
    tick()
    const timer = due && setInterval(tick, 100)
    return () => clearInterval(timer)
  }, [due])
  const soon = left <= COUNTDOWN
  return (
    <>
      {soon && <button className="btn" onClick={onWait}>Wait</button>}
      <button className="btn-primary relative min-w-36 overflow-hidden tabular-nums" disabled={disabled} onClick={onSend}>
        {soon && <motion.span aria-hidden className="absolute inset-0 origin-left bg-canvas/25" initial={{ scaleX: 1 }} animate={{ scaleX: 0 }} transition={{ duration: COUNTDOWN, ease: 'linear' }} />}
        <span className="relative">{soon ? `Sending in ${left}` : 'Send answer ⌘↵'}</span>
      </button>
    </>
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
      <span className={`font-semibold whitespace-nowrap tabular-nums ${part < 1 ? 'text-muted' : 'text-fail'}`}>
        {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')} of {minutes}:00{part === 1 && ', time is up'}
      </span>
      <span aria-hidden className="absolute inset-x-0 -bottom-[1.5px] h-1 origin-left bg-note transition-transform duration-1000 ease-linear" style={{ transform: `scaleX(${part})` }} />
    </>
  )
}

type Said = ReturnType<typeof turns>
const PLACES: Record<string, string> = { editor: 'the editor', board: 'the whiteboard', task: 'your task' }
const placesOf = (shown: Said[number]['shown']) => new Intl.ListFormat('en').format(shown.map(([name]) => PLACES[name] ?? name))

function Transcript({ name, said, writing, waiting }: { name: string; said: Said; writing: string; waiting: boolean }) {
  const bottom = useRef<HTMLDivElement>(null)
  // While you work in silence, there is nothing to read.
  const lines = said.filter((turn) => turn.text || turn.who === 'Interviewer')
  if (writing) lines.push({ who: 'Interviewer', text: writing, shown: [], nods: false })
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: 'end' })
  }, [lines.length, writing])
  return (
    <div className="min-h-[40vh] flex-1 space-y-6 overflow-auto overscroll-contain px-5 py-8 sm:px-8 lg:min-h-0" aria-live="polite" aria-busy={!!writing}>
      {!lines.length && waiting && (
        <div className="grid h-full place-content-center justify-items-center gap-3 text-muted">
          <Presence state="Thinking" big silent />
          Your interviewer is preparing the first question
        </div>
      )}
      {lines.map(({ who, text, shown, nods }, i) => (
        <motion.div key={i} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 180, damping: 24 }}>
          {who === 'You' ? (
            <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-note px-4 py-2 text-pen">
              <p className="whitespace-pre-wrap">{text}</p>
              {shown.length > 0 && <p className="mt-1 text-sm opacity-75">You also changed {placesOf(shown)}.</p>}
            </div>
          ) : nods ? (
            <p className="hand text-lg text-interviewer">{name} nods.</p>
          ) : (
            <div className={`max-w-prose leading-snug text-pretty transition-[font-size,color] duration-300 ${i === lines.length - 1 ? 'text-2xl font-bold tracking-[-0.01em]' : 'text-lg font-semibold text-muted'}`}>
              {text}
              {shown.length > 0 && <p className="hand mt-1 text-xl text-interviewer">Look at {placesOf(shown)}.</p>}
            </div>
          )}
        </motion.div>
      ))}
      <div ref={bottom} />
    </div>
  )
}

/** What you drew, wrote and said. */
function Record({ interview: { topic, messages, board = [], code } }: { interview: Interview }) {
  return (
    <section>
      {board.length > 0 && (
        <>
          <Heading>Your whiteboard</Heading>
          <div className="sheet mb-8 overflow-hidden">
            <Suspense fallback={<p className="p-5 text-sm text-muted">Opening the whiteboard…</p>}><Picture elements={board} /></Suspense>
          </div>
        </>
      )}
      {Object.entries(screenOf(topic) === 'project' ? (JSON.parse(code) as Files) : { 'Your editor': code }).map(([name, text]) => text.trim() && <Fold key={name} title={name}><CodeBlock code={text} /></Fold>)}
      <Fold title="Transcript">
        <div className="space-y-4">
          {turns(messages).map(({ who, text, shown, nods }, i) => (
            <div key={i} className="max-w-prose">
              <p className="text-sm text-faint">{nods ? 'Interviewer nods' : who === 'You' && !text ? 'You worked' : who}</p>
              <p className={`whitespace-pre-wrap ${who === 'You' ? 'text-muted' : ''}`}>{text}</p>
              {shown.map(([name, content]) => (
                <details key={name} className="mt-1 text-sm">
                  <summary className="cursor-pointer text-faint hover:text-accent">{name === 'board' ? 'the whiteboard, as text' : (PLACES[name] ?? name)}</summary>
                  <div className="mt-2"><Code>{content}</Code></div>
                </details>
              ))}
            </div>
          ))}
        </div>
      </Fold>
    </section>
  )
}

function ReportPage({ interview }: { interview: Interview }) {
  const { id, provider, topic, level, startedAt, used, report, reporter = '', messages, cost } = interview
  const navigate = useNavigate()
  const ai = useAsk()
  // On your other devices, there is only the report.
  const here = messages.length > 0

  async function write() {
    const answer = await ai.run(reportQuestion(interview))
    if (answer) await saveInterview(id, { report: JSON.parse(answer.text) as Report, reporter: answer.model, cost: cost + answer.cost })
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
        <p className="hand text-2xl text-accent">{topic}, {level.toLowerCase()} level</p>
        {report ? (
          <h1 aria-label={report.verdict} className={`mt-6 mb-10 w-fit ${/pass/i.test(report.verdict) ? 'text-pass' : 'text-fail'}`}><Stamp scraps={/pass/i.test(report.verdict)}>{report.verdict}</Stamp></h1>
        ) : <h1 className="title mt-2 text-5xl">Your report</h1>}
        {report && <p className="mt-4 max-w-prose text-lg leading-relaxed"><Rich text={report.summary} /></p>}
        {here && report && PROVIDERS.gemini.backups.includes(reporter) && !ai.busy && !ai.error && (
          <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
            Another model wrote this, because the best one was busy or used up for today. It can be less exact, or too kind.
            <button className="btn" onClick={write}>Write it again</button>
          </p>
        )}
        {ai.busy && <div className="mt-5 space-y-2"><Thinking label="Reading the whole conversation" /><p className="text-sm text-faint">This can take a minute or two. Keep the page open.</p></div>}
        {ai.error && <div className="mt-5"><Problem error={ai.error} onRetry={write} /></div>}
      </header>
      {report && <Findings report={report} />}
      {here ? <Record interview={interview} /> : <p className="text-muted">What you said, wrote and drew is only in the browser where you had this interview.</p>}
      <footer className="flex flex-wrap items-center gap-3 border-t-[1.5px] border-dashed border-edge pt-6 text-sm">
        <p className="mr-auto text-muted">{new Date(startedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}, {Math.max(1, Math.round(used / 60_000))} min, {price(cost)}{provider === 'gemini' && ', or nothing without billing'}</p>
        <button className="btn" onClick={remove}>Delete</button>
        <Link to="/interview" className="btn-primary">New interview</Link>
      </footer>
    </div>
  )
}

const Heading = ({ children }: { children: ReactNode }) => <h2 className="title mb-5 text-3xl">{children}</h2>

const Fold = ({ title, children }: { title: ReactNode; children: ReactNode }) => (
  <details className="group border-t-[1.5px] border-line last:border-b-[1.5px]">
    <summary className="flex items-baseline gap-4 py-4 text-lg font-bold marker:content-none hover:text-accent">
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
              <p className="flex justify-between"><span className="font-bold">{SCORES[key]}</span><span className="text-muted tabular-nums">{score} of 5</span></p>
              <div aria-hidden className="my-2 flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <span key={n} className="h-3 flex-1 overflow-hidden rounded-full border-[1.5px] border-edge">
                    {n <= Number(score) && <motion.span className="block h-full origin-left bg-note" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.15 * i + 0.1 * n, duration: 0.25 }} />}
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
              <div className="note"><dt className="hand text-xl">A stronger answer</dt><dd><Rich text={q.better} /></dd></div>
            </dl>
          </Fold>
        ))}
      </section>

      {report.work && (
        <section>
          <Heading>How you worked</Heading>
          <p className="max-w-prose leading-relaxed"><Rich text={report.work} /></p>
        </section>
      )}

      {report.missed.length > 0 && (
        <section>
          <Heading>Concepts you missed</Heading>
          <dl className="max-w-prose divide-y-[1.5px] divide-line border-y-[1.5px] border-line">
            {report.missed.map((m) => (
              <div key={m.concept} className="py-3"><dt className="font-bold"><Rich text={m.concept} /></dt><dd className="text-muted"><Rich text={m.explanation} /></dd></div>
            ))}
          </dl>
        </section>
      )}

      <section>
        <Heading>What to do next</Heading>
        <List items={report.improve} />
        <ul className="mt-8 grid gap-5 sm:grid-cols-2">
          {report.revise.map((r, i) => {
            // Reports from before the move to Engineering Gym have other paths, but the same last part.
            const place = cardOf(r.link.split('/').at(-1))
            return (
              <li key={r.topic} className="grid">
                <Note to={place?.path} colour={place && tracks[place.track]!.colour} tilt={tiltOf(r.topic)} index={i}>
                  <span className="title text-lg leading-tight">{place?.title ?? r.topic}</span>
                  <span className="mt-1 text-sm"><Rich text={r.why} /></span>
                </Note>
              </li>
            )
          })}
        </ul>
      </section>
    </>
  )
}
