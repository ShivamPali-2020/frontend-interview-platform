import { useLiveQuery } from 'dexie-react-hooks'
import { motion } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { Folder } from '@/design/Folder'
import { Pills } from '@/design/Pills'
import { Rich } from '@/design/Text'
import { useAsk } from '@/features/ai/ask'
import type { Answer, Message } from '@/features/ai/config'
import { Connect } from '@/features/ai/Connect'
import { Written } from '@/features/ai/ui'
import { patience, useMic, useSpeaker } from '@/features/ai/voice'
import { useAccount } from '@/lib/account'
import { deleteInterview, getInterview, saveInterview, type Interview } from '@/lib/db'
import { Desk, type Place } from './Desk'
import { below, given, news, nextLook, sheetOf, speech, spoken, turns, withTurn } from './interview'
import { personOf } from './people'
import { PLACES, ReportPage } from './ReportPage'
import { ROUNDS, screenOf } from './rounds'
import { Caller, Mirror, Round, useCamera, type State } from './Stage'
import { useOnOpen } from './useOnOpen'
import type { Drawing } from './Whiteboard'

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

const PLACE_NAMES = { editor: 'Editor', board: 'Board', project: 'Code' }

function Room({ interview }: { interview: Interview }) {
  const { id, provider, topic, minutes, byVoice, handsFree, voice, accent, system, messages, watch } = interview
  const navigate = useNavigate()
  const { services } = useAccount()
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
  const camera = useCamera((useLocation().state as { camera?: boolean } | null)?.camera)
  const answered = messages.at(-1)!.role === 'user'
  const goesOut = handsFree && mic.listening && !answered ? due : undefined

  const person = personOf(interview)
  const said = turns(messages)
  const writing = answered ? speech(ai.text) : ''
  const sheet = sheetOf(answered && ai.text ? [...messages, { role: 'assistant', content: ai.text }] : messages)
  const nods = said.at(-1)?.nods
  const state: State = ai.busy && !ai.text ? 'thinking' : speaker.speaking || ai.busy ? 'speaking' : eyes.busy ? 'looking' : nods && !draft ? 'nodding' : mic.listening || draft ? 'listening' : 'resting'
  const question = writing || said.findLast((turn) => turn.who === 'Interviewer' && turn.text)?.text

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
    const answer = await ai.run({ call: provider === 'call', task: 'interview', system, messages: history }, (text) => {
      if (sent.current) mic.stop()
      sent.current = false
      if (byVoice) speaker.say(speech(text), false)
    })
    if (!answer) return speaker.hush()
    if (byVoice) speaker.say(speech(answer.text), true)
    await save(history, answer)
  }
  // After hello, it is your turn. Nobody has asked an AI yet.
  useOnOpen(() => (answered ? void reply(messages) : byVoice && messages.length === 2 && speaker.say(spoken(messages[1]!), true)))

  /** Another AI goes on in the same conversation. The question to the last one is off, unless its answer is already coming. */
  function goOn() {
    eyes.stop()
    if (answered && !ai.text) void reply(messages)
  }

  /** The interviewer looks at your screen while you work. Mostly, they say nothing. */
  async function look() {
    // Without waiting for anything first, so that an answer of yours always stops it.
    const history = withTurn(live(interview), draft, Date.now() - start, { quiet: true })
    const answer = await eyes.run({ task: 'look', system, messages: history })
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
    const worked = said.some((turn) => turn.who === 'You') || (!now.defends && news(now).length > 0)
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

  const screen = screenOf(topic)
  const [tab, setTab] = useState<'Task' | 'Conversation' | 'Your AI'>('Task')
  // A problem comes to the front by itself, and stays there until you open another tab.
  const [read, setRead] = useState<Error>()
  const front = ai.error && ai.error !== read ? 'Your AI' : tab
  const [place, setPlace] = useState<Place>('notes')
  // How much the interviewer has added to each place, and how much of that you have seen.
  const added: Record<Place, number> = { notes: Number(!!sheet.task) + sheet.asked.length + sheet.changes.length, work: messages.filter((message) => given(message).editor || given(message).board).length, app: 0 }
  const [seen, setSeen] = useState(added)
  function go(next: Place) {
    setSeen({ ...seen, [place]: added[place], [next]: added[next] })
    setPlace(next)
  }

  return (
    <div data-full className="call">
      <h1 className="sr-only">{topic} with {person.name}</h1>
      <div data-part="people" className="relative flex gap-3">
        <Caller person={person} state={state} beat={messages.length} className="size-19 sm:size-26 lg:h-[clamp(6.5rem,15vh,10rem)] lg:w-auto lg:flex-1" />
        <Mirror stream={camera.stream} hears={mic.listening} className={`lg:h-[clamp(6.5rem,15vh,10rem)] lg:flex-1 max-lg:absolute! max-lg:-right-1.5 max-lg:-bottom-1.5 max-lg:size-10 max-lg:rounded-xl sm:max-lg:size-13 ${camera.stream ? '' : 'max-lg:hidden'}`} />
      </div>

      <div data-part="controls" className="flex flex-wrap items-center gap-2 max-[24rem]:gap-1">
        <Pills label="What you see" options={screen === 'project' ? ['notes', 'work', 'app'] : ['notes', 'work']} value={place} onChange={go} show={(part: Place) => `${part === 'notes' ? 'Notes' : part === 'app' ? 'App' : PLACE_NAMES[screen]}${part !== place && added[part] > seen[part] ? ' •' : ''}`} className="-ml-1 gap-0! max-[24rem]:*:px-2.5 lg:hidden!" />
        <Clock start={start} minutes={minutes} />
        <span className="flex-1" />
        {byVoice && <Round label={mic.listening ? 'Pause the microphone' : speaker.speaking ? 'Interrupt and answer' : 'Speak'} icon={mic.listening ? 'mic' : 'micOff'} aria-pressed={mic.listening} disabled={answered} onClick={talk} />}
        <Round label={camera.stream ? 'Turn the camera off' : 'Turn the camera on. Only you see it'} icon={camera.stream ? 'camera' : 'cameraOff'} aria-pressed={!!camera.stream} onClick={camera.turn} />
        <Round label="End the call" icon="hangUp" className="border-fail! bg-fail! text-canvas! hover:opacity-85 lg:w-14 lg:rounded-full" onClick={end} />
      </div>

      <div data-part="words" className="max-h-28 overflow-auto overscroll-contain lg:max-h-[22vh]" aria-live="polite" aria-busy={!!writing}>
        {nods && !writing && <p className="hand text-lg leading-none text-interviewer">{person.name} nods.</p>}
        <p className="leading-snug font-bold tracking-[-0.01em] text-pretty lg:text-[1.15rem]">{question}</p>
        {ai.busy && !ai.text && <Late>The AI is slow at the moment. Your answer is saved. <button className="font-semibold underline hover:text-accent" onClick={() => { setTab('Your AI'); go('notes') }}>Switch to another AI</button></Late>}
        {/* The reason is in another tab, or on a phone behind your work. */}
        {ai.error && (front !== 'Your AI' || place !== 'notes') && <p role="alert" className={`text-sm text-fail ${front === 'Your AI' ? 'lg:hidden' : ''}`}>The AI does not answer. <button className="font-semibold underline" onClick={() => { setRead(undefined); go('notes') }}>See why</button></p>}
      </div>

      <Folder label="Notes" tabs={['Task', 'Conversation', 'Your AI']} value={front} onChange={(tab) => { setTab(tab); setRead(ai.error) }} part="notes" className={place === 'notes' ? '' : 'max-lg:invisible'}>
        {/* Every tab begins at its top, wherever the last one was. */}
        <div key={front} className="min-h-0 flex-1 overflow-auto overscroll-contain">
          {front === 'Task' ? <Sheet sheet={sheet} screen={screen} name={person.name} /> : front === 'Conversation' ? <Transcript name={person.name} said={said} writing={writing} /> : (
            <div className="space-y-4 p-4">
              {ai.error && <div role="alert" className="text-sm text-fail">{ai.error.message}<button className="btn mt-2 flex" onClick={goOn}>Try again</button></div>}
              {/* Always the same one, because you may be typing a key when a problem arrives. */}
              <Connect
                problem={ai.error ? 'With another one, the call goes on where it stopped.' : services.length ? 'You can switch at any time. The call goes on where it is.' : 'The free AI of this site answers now. With one of your own, the call goes on where it is.'}
                provider={ai.error?.setup}
                broken={ai.error?.setup && [ai.error.setup]}
                onRetry={goOn}
              />
              <p className="text-sm text-pretty text-muted">Whoever you switch to gets this whole call, and your résumé and the job description if you added them.</p>
            </div>
          )}
        </div>
      </Folder>

      <div data-part="work" className={place === 'notes' ? 'max-lg:invisible' : ''}>
        <Desk interview={interview} place={place} drawing={drawing} looking={eyes.busy} speaking={speaker.speaking} onOutput={(text) => void (output.current = text)} onWork={work} onRun={() => send()} />
      </div>

      <div data-part="answer">
        <textarea
          aria-label="Your answer"
          rows={2}
          className="field block max-h-40 w-full resize-y field-sizing-content"
          placeholder={byVoice ? 'Your words appear here while you speak. You can correct them.' : 'Write as you would speak.'}
          value={draft}
          onChange={(e) => {
            mic.stop()
            write(e.target.value)
          }}
          onKeyDown={(e) => e.key === 'Enter' && (e.metaKey || e.ctrlKey) && send()}
        />
        {(mic.problem || camera.problem) && <p role="alert" className="mt-1 text-sm text-fail">{mic.problem || camera.problem}</p>}
        <div className="mt-2 flex items-center justify-end gap-2">
          {byVoice && (
            <label className="mr-auto flex w-fit items-center gap-2 text-sm font-semibold text-muted" title="Send my answer when I stop talking">
              <input
                type="checkbox"
                className="size-4 accent-accent"
                checked={!!handsFree}
                onChange={(e) => {
                  setDue(undefined)
                  void saveInterview(id, { handsFree: e.target.checked })
                }}
              />
              Hands-free
            </label>
          )}
          <SendButton due={goesOut} disabled={!draft.trim() || answered} onWait={() => setDue(undefined)} onSend={() => send()}>
            <Round label="Ask for a hint" icon="hint" className="size-9!" disabled={answered} onClick={() => send(`${draft} Can you give me a hint?`)} />
          </SendButton>
        </div>
      </div>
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
  return late && <p role="status" className="text-sm text-muted">{children}</p>
}

const COUNTDOWN = 3

type SendButtonProps = { due?: number; disabled: boolean; onWait: () => void; onSend: () => void; /** What stands next to it, as long as nothing counts down. */ children: ReactNode }

/** Before an answer goes out by itself, the button counts down. */
function SendButton({ due, disabled, onWait, onSend, children }: SendButtonProps) {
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
      {soon ? <button className="btn" onClick={onWait}>Wait</button> : children}
      <button className="btn-primary relative min-w-32 overflow-hidden py-2 tabular-nums" disabled={disabled} onClick={onSend}>
        {soon && <motion.span aria-hidden className="absolute inset-0 origin-left bg-canvas/25" initial={{ scaleX: 1 }} animate={{ scaleX: 0 }} transition={{ duration: COUNTDOWN, ease: 'linear' }} />}
        <span className="relative">{soon ? `Sending in ${left}` : 'Send answer'}</span>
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
  const over = seconds >= minutes * 60
  return (
    <span className={`flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap tabular-nums ${over ? 'text-fail' : 'text-muted'}`} title={over ? 'Time is up' : `${minutes} minutes in total`}>
      <svg viewBox="0 0 20 20" aria-hidden className="size-5 -rotate-90 max-sm:hidden"><circle cx="10" cy="10" r="7.5" fill="none" stroke="var(--color-line)" strokeWidth="3" /><circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" strokeWidth="3" pathLength="1" strokeDasharray={`${Math.min(1, seconds / (minutes * 60))} 1`} /></svg>
      {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}{over && <span className="sr-only">, time is up</span>}
    </span>
  )
}

const DO = { editor: 'write', board: 'draw', project: 'build' }

/** What is new must not hide below the edge of the sheet. Out here, it is always the same function, so React calls it only once for each note. */
const intoView = (note: HTMLElement | null) => note?.scrollIntoView({ block: 'nearest' })

/** What lies next to your work: the task, what you asked about it, and what has changed. Until it is there, it says how the call goes. */
export function Sheet({ sheet: { task, asked, changes }, screen, name }: { sheet: ReturnType<typeof sheetOf>; screen: keyof typeof DO; name: string }) {
  if (!task)
    return (
      <div className="p-5">
        <p className="hand mb-3 text-2xl leading-tight text-accent">How this call goes</p>
        <ol className="space-y-2 text-[0.95rem] text-muted [counter-reset:step]">
          {['A bit about you. Two or three minutes are enough.', `${name} shows you what to build. It lands here.`, 'Ask about everything that is unclear. The answers land here, too.', `You ${DO[screen]} and talk. ${name} asks back.`, 'Something changes, as in real life.', 'You get a report, line by line.'].map((step, i) => (
            <li key={step} className={`grid grid-cols-[1.6rem_minmax(0,1fr)] ${i ? '' : 'font-bold text-ink'}`}><span className="hand text-xl leading-6 text-accent">{i + 1}</span>{step}</li>
          ))}
        </ol>
      </div>
    )
  // The first line is the title, with or without stars.
  const [, title, about = ''] = /^[#* ]*(.+?)\**\s*(?:\n([\s\S]*))?$/.exec(task) ?? []
  return (
    <div className="space-y-5 p-5 text-[0.95rem] leading-relaxed">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h2 className="title mb-2 text-xl leading-tight">{title}</h2>
        <Written text={about} />
      </motion.div>
      {changes.map((change) => (
        <motion.div key={change} ref={intoView} data-note="pink" className="note scroll-mb-14 px-4 py-3" initial={{ opacity: 0, y: -30, rotate: 4 }} animate={{ opacity: 1, y: 0, rotate: -0.8 }} transition={{ type: 'spring', stiffness: 220, damping: 16 }}>
          <p className="hand text-xl leading-tight">New</p>
          <p><Rich text={change} /></p>
        </motion.div>
      ))}
      {asked.length > 0 && (
        <section>
          <h2 className="hand mb-1 text-xl text-accent">You asked</h2>
          <ul className="divide-y-[1.5px] divide-line">
            {asked.map((line) => {
              const [, what = '', answer = line] = /^(.+?[?:]):?\s*(\S.*)$/.exec(line) ?? []
              return <motion.li key={line} className="py-1.5" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}><b>{what}</b> <Rich text={answer} /></motion.li>
            })}
          </ul>
        </section>
      )}
    </div>
  )
}

const placesOf = (shown: ReturnType<typeof turns>[number]['shown']) => new Intl.ListFormat('en').format(shown.map(([name]) => PLACES[name] ?? name))

/** Everything that was said. */
export function Transcript({ name, you, said, writing = '' }: { name: string; /** Somebody else than you. */ you?: string; said: ReturnType<typeof turns>; writing?: string }) {
  const bottom = useRef<HTMLDivElement>(null)
  // While you work in silence, there is nothing to read.
  const lines = said.filter((turn) => turn.text || turn.who === 'Interviewer')
  if (writing) lines.push({ who: 'Interviewer', text: writing, shown: [], nods: false })
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: 'nearest' })
  }, [lines.length, writing])
  return (
    <div className="space-y-3.5 p-4 text-[0.95rem] leading-snug">
      {lines.map(({ who, text, shown, nods }, i) => (
        <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          {who === 'You' ? (
            <div className="ml-auto w-fit max-w-[88%] rounded-2xl rounded-br-sm bg-note px-3.5 py-2 text-pen">
              {you && <p className="text-xs font-bold">{you}</p>}
              <p className="whitespace-pre-wrap">{text}</p>
              {shown.length > 0 && <p className="mt-1 text-sm opacity-75">You also changed {placesOf(shown)}.</p>}
            </div>
          ) : nods ? (
            <p className="hand text-lg text-interviewer">{name} nods.</p>
          ) : (
            <div className="max-w-prose">
              <p className="text-xs font-bold text-interviewer">{name}</p>
              {text}
              {shown.length > 0 && <p className="hand mt-0.5 text-lg text-interviewer">Look at {placesOf(shown)}.</p>}
            </div>
          )}
        </motion.div>
      ))}
      <div ref={bottom} />
    </div>
  )
}
