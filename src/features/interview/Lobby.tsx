import { useLiveQuery } from 'dexie-react-hooks'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { check, type Connection } from '@/features/ai/ask'
import { nameOf, providers, type Provider } from '@/features/ai/config'
import { Connect } from '@/features/ai/Connect'
import { Problem, Thinking } from '@/features/ai/ui'
import { canListen, useMic, useSpeaker, useVoices } from '@/features/ai/voice'
import { boardKey } from '@/kinds/designs/board'
import { loadDesign } from '@/kinds/designs/load'
import { addInterview, getDraft, getInterviews, saveDraft, type Interview } from '@/lib/db'
import { cardOf } from '@/lib/registry'
import { Note, tiltOf } from '@/design/board'
import { Glance } from './Glance'
import { LOOKS, opening } from './interview'
import { Presence } from './Presence'
import { interviewer, LEVELS, ROUNDS, screenOf, STARTER, withoutContacts, type Setup } from './rounds'

const keys = <T extends object>(of: T) => Object.keys(of) as (keyof T)[]

const ACCENTS = { 'en-IN': 'Indian English', 'en-US': 'American English', 'en-GB': 'British English', 'en-AU': 'Australian English' }

/** How each round sounds: a question, a quick answer, and what the interviewer makes of it. */
const SAMPLES: Record<Setup['topic'], [string, string, string]> = {
  JavaScript: ['Your search box asks the server on every key. How do you stop an old answer from replacing a new one?', 'I would debounce the input.', 'That sends fewer requests. Can two of them still overlap?'],
  React: ['This list renders again on every key. What do you do?', 'I would wrap each row in memo.', 'Every row gets an arrow function as onClick. What does memo compare?'],
  'Machine coding': ['Your task is next to the code: a board of cards that one can move with the mouse and the keyboard. How will you divide it?', 'Every card keeps its own position.', 'Two cards swap places. Who knows the new order?'],
  'System design': ['Design the live map of a delivery app. Please draw while you explain.', 'I would open a socket for every rider.', 'I have drawn four hundred riders next to your map, on an old phone with a weak signal. Follow one position through your boxes.'],
  'Low-level design': ['Design the toasts that any part of an app can call. What does another team write?', 'They call showToast with a text.', 'An upload fails, and the toast still says "Uploading". Where in your types can they change it?'],
}

/** What to know about an interviewer before you call them. */
const ABOUT: Partial<Record<Provider, string>> = {
  gemini: 'Free without billing, but the best model answers only about 20 times a day. After that, and at busy hours, another one steps in. Google may use what you say to improve its products.',
  openrouter: 'Free, but only for about 50 answers a day, and another model each time. Some of them are weaker interviewers.',
  groq: 'It answers very fast. It cannot see what you draw by hand, only boxes, arrows and text, and a long interview can reach the limit of a free account.',
}

/** What the interviewer can read before the call. */
const PAPERS = {
  resume: { name: 'My résumé', ask: 'Paste the text of your résumé.' },
  job: { name: 'A job description', ask: 'Paste the text of the job ad.' },
}
type Papers = Record<keyof typeof PAPERS, string>
const paper = async (name: keyof Papers) => (await getDraft(`interview-${name}`))?.code ?? ''

export default function Interviews() {
  const past = useLiveQuery(getInterviews)
  const papers = useLiveQuery(async () => ({ resume: await paper('resume'), job: await paper('job') }))
  return past && papers && <Lobby past={past} saved={papers} />
}

function Lobby({ past, saved }: { past: Interview[]; saved: Papers }) {
  const navigate = useNavigate()
  const last = past.at(-1)
  // From a design you come with its problem, and maybe with your own drawing.
  const [params, setParams] = useSearchParams()
  const design = cardOf(params.get('design') ?? undefined)
  const [chosen, setChosen] = useState<Setup>(() => ({
    topic: design ? 'System design' : (last?.topic ?? 'React'),
    level: last?.level ?? 'Senior',
    minutes: design ? 45 : (last?.minutes ?? 30),
    byVoice: last?.byVoice ?? canListen,
    voice: last?.voice,
    accent: last?.accent ?? (navigator.language in ACCENTS ? navigator.language : 'en-US'),
    provider: last?.provider,
    watch: last?.watch ?? true,
    handsFree: last?.handsFree ?? true,
  }))
  const change = (changes: Partial<Setup>) => setChosen((s) => ({ ...s, ...changes }))
  // The texts stay here when you switch them off.
  const [papers, setPapers] = useState(saved)
  const [used, setUsed] = useState({ resume: !!(last ? last.resume : saved.resume), job: !!(last ? last.job : saved.job) })
  const voices = useVoices()
  // Until you choose a voice, the one of this computer. The interviewer has the name of the voice.
  const setup = { ...chosen, voice: chosen.voice ?? voices.find((v) => v.default)?.name }

  const [connections, setConnections] = useState<Partial<Record<Provider, Connection>>>({})
  function connect() {
    setConnections({})
    void check((provider, connection) => setConnections((all) => ({ ...all, [provider]: connection })))
  }
  useEffect(connect, [])
  const problemOf = (p: Provider) => (typeof connections[p] === 'object' ? connections[p] : undefined)
  // Until you choose one, the first service with a key.
  const provider = setup.provider ?? providers.find((p) => !problemOf(p)?.setup) ?? providers[0]!
  const problem = problemOf(provider)
  const choose = (provider: Provider) => change({ provider })

  async function start() {
    const code = screenOf(setup.topic) === 'project' ? JSON.stringify(STARTER) : ''
    const read = (name: keyof Papers) => (used[name] ? withoutContacts(papers[name]) : '')
    const about = setup.topic === 'System design' ? design : undefined
    const drawing = about && params.get('board') === 'mine' && (await getDraft(boardKey(about.slug)))?.code
    const board = drawing ? JSON.parse(drawing) : []
    const full = { ...setup, provider, resume: read('resume'), job: read('job'), problem: about && (await loadDesign(about)).call, prepared: board.length > 0 }
    const id = await addInterview({ ...full, system: interviewer(full, past), messages: [opening({ ...full, code, board })], startedAt: Date.now(), used: 0, code, board, cost: 0 })
    navigate(`/interview/${id}`)
  }

  return (
    <div data-note={ROUNDS[setup.topic].colour} className="mx-auto max-w-6xl px-5 pt-10 pb-16">
      <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div>
          <h1 className="title text-5xl leading-[1.04] sm:text-6xl">
            {setup.minutes} minutes of <span key={setup.topic} className="marker">{setup.topic}</span>, at {setup.level.toLowerCase()} level
          </h1>
          <p className="mt-5 max-w-prose text-lg text-muted">Only difficult questions, one at a time, and {nameOf(provider)} cross-examines you on every answer. When the call is over, you get a report: what was right, what was missing, and what to learn next.</p>
          <div className="mt-9 space-y-5">
            <div className="space-y-2">
              <Choice label="Round" options={keys(ROUNDS)} value={setup.topic} onChange={(topic) => change({ topic })} />
              <Hint>{ROUNDS[setup.topic].about}</Hint>
              {design && setup.topic === 'System design' && (
                <Hint>
                  <span className="font-semibold text-ink">The problem is “{design.title}”{params.get('board') === 'mine' && ', and your drawing is on the board'}.</span>{' '}
                  <button className="font-semibold text-accent underline decoration-2 underline-offset-3 hover:text-ink" onClick={() => setParams({}, { replace: true })}>Surprise me instead</button>
                </Hint>
              )}
            </div>
            <Choice label="Level" options={keys(LEVELS)} value={setup.level} onChange={(level) => change({ level })} />
            <Choice label="Length" options={[15, 30, 45, 60, 90]} show={(n) => `${n} min`} value={setup.minutes} onChange={(minutes) => change({ minutes })} />
            <div className="space-y-2">
              <Row label="Based on">
                {keys(PAPERS).map((name) => (
                  <button key={name} aria-pressed={used[name]} onClick={() => setUsed({ ...used, [name]: !used[name] })} className={`flex items-center gap-2 rounded-full border-[1.5px] border-edge px-3.5 py-1 font-semibold transition-colors ${used[name] ? 'bg-note text-pen' : 'bg-panel hover:bg-raised'}`}>
                    {PAPERS[name].name} <span aria-hidden className={`transition-transform ${used[name] ? 'rotate-45' : ''}`}>+</span>
                  </button>
                ))}
              </Row>
              {keys(PAPERS).map((name) => used[name] && (
                <motion.div key={name} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="max-w-prose sm:ml-[5.75rem]">
                  <textarea
                    aria-label={PAPERS[name].name}
                    rows={5}
                    maxLength={12_000}
                    className="field block w-full resize-y"
                    placeholder={PAPERS[name].ask}
                    value={papers[name]}
                    onChange={(e) => {
                      setPapers({ ...papers, [name]: e.target.value })
                      void saveDraft(`interview-${name}`, e.target.value)
                    }}
                  />
                </motion.div>
              ))}
              <Hint>
                {used.resume || used.job
                  ? `${nameOf(provider)} gets this text${provider === 'gemini' ? ', and without billing Google may use it to improve its products' : ''}. Email addresses, phone numbers and links are taken out first. Delete your name and address yourself, because the interview does not need them.`
                  : 'Optional. With your résumé, they dig into what you built. With a job description, the problems come from that product.'}
              </Hint>
            </div>
            <div className="space-y-2">
              <Choice label="Interviewer" options={providers} show={nameOf} value={provider} onChange={choose} />
              {!problem?.setup && ABOUT[provider] && <Hint>{ABOUT[provider]}</Hint>}
            </div>
            <div className="space-y-2">
              <Choice label="Looks on" options={['While I work', 'Only when I answer']} value={setup.watch ? 'While I work' : 'Only when I answer'} onChange={(when) => change({ watch: when === 'While I work' })} />
              {setup.watch && <Hint>When you pause, they read what you wrote or drew, and speak up if it matters. That is one request each time, and at most {LOOKS} in a call.</Hint>}
            </div>
            <Choice label="Answer" options={canListen ? ['By voice', 'By typing'] : ['By typing']} value={setup.byVoice ? 'By voice' : 'By typing'} onChange={(by) => change({ byVoice: by === 'By voice' })} />
            {setup.byVoice && <VoiceCheck setup={setup} voices={voices} onChange={change} />}
            {!canListen && <p className="text-sm text-muted">This browser cannot listen to you. In Chrome you can also answer by voice.</p>}
          </div>
        </div>
        {/* As long as no key works, the panel offers all of them. */}
        {problem?.setup ? <Connect problem={problem.message} provider={provider} broken={providers.filter((p) => problemOf(p)?.setup)} onChoose={Object.values(connections).includes('ready') ? undefined : choose} onRetry={connect} /> : (
          <div className="flex flex-col gap-6 lg:sticky lg:top-(--header)">
            <Sample setup={setup} />
            <div className="max-lg:order-first">
              {connections[provider] === 'ready' && <button className="btn-primary w-full py-3 text-base" onClick={start}>Start the interview</button>}
              {!connections[provider] && <Thinking label="Looking for your AI" />}
              {problem && <Problem error={problem} onRetry={connect} />}
            </div>
          </div>
        )}
      </div>
      {past.length > 0 && <Past interviews={past.toReversed()} />}
    </div>
  )
}

const Hint = ({ children }: { children: ReactNode }) => <p className="max-w-prose text-sm text-muted sm:ml-[5.75rem]">{children}</p>

type ChoiceProps<T> = { label: string; options: T[]; value: T; show?: (option: T) => string; onChange: (option: T) => void }

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div role="group" aria-label={label} className="grid gap-x-5 gap-y-2 text-sm sm:grid-cols-[4.5rem_minmax(0,1fr)] sm:items-center">
    <span className="font-bold">{label}</span>
    <div className="flex flex-wrap gap-1.5">{children}</div>
  </div>
)

const Choice = <T extends string | number>({ label, options, value, show = String, onChange }: ChoiceProps<T>) => (
  <Row label={label}>
    {options.map((option) => (
      <button key={option} aria-pressed={option === value} onClick={() => onChange(option)} className={`relative rounded-full px-3.5 py-1.5 font-semibold transition-colors ${option === value ? 'text-canvas' : 'text-muted hover:text-ink'}`}>
        {option === value && <motion.span layoutId={label} className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
        <span className="relative">{show(option)}</span>
      </button>
    ))}
  </Row>
)

/** Choose a voice and an accent, and hear whether both directions work. */
function VoiceCheck({ setup, voices, onChange }: { setup: Setup; voices: SpeechSynthesisVoice[]; onChange: (changes: Partial<Setup>) => void }) {
  const [heard, setHeard] = useState('')
  const mic = useMic(setup.accent, setHeard)
  const speaker = useSpeaker(setup.voice, () => mic.start())
  const active = speaker.speaking || mic.listening

  function test() {
    setHeard('')
    speaker.hush()
    mic.stop()
    if (!active) speaker.say('Hello. I will be your interviewer today. Say something, and see if I understand you.', true)
  }

  return (
    <div className="sheet max-w-prose p-4 text-sm sm:ml-[5.75rem]">
      <div className="flex flex-wrap items-end gap-3">
        {voices.length > 0 && (
          <label className="grid gap-1 text-muted">
            Voice
            <select className="field max-w-52" value={setup.voice ?? ''} onChange={(e) => onChange({ voice: e.target.value })}>
              {voices.map((v) => <option key={v.name} value={v.name}>{v.name}</option>)}
            </select>
          </label>
        )}
        <label className="grid gap-1 text-muted">
          You speak
          <select className="field" value={setup.accent} onChange={(e) => onChange({ accent: e.target.value })}>
            {Object.entries(ACCENTS).map(([code, name]) => <option key={code} value={code}>{name}</option>)}
          </select>
        </label>
        <button className="btn py-2" onClick={test}>{active ? 'Stop' : 'Try it'}</button>
      </div>
      {active && <div className="mt-3"><Presence state={speaker.speaking ? 'Speaking' : 'Listening'} /></div>}
      {heard && <p className="mt-3">I heard: {heard}</p>}
      {mic.problem && <p role="alert" className="mt-3 text-fail">{mic.problem}</p>}
      <p className="mt-3 text-muted">Chrome sends your voice to Google to turn it into text. This app keeps only the text. When you stop talking, your answer goes out by itself, after a short countdown. You can switch that off during the call.</p>
    </div>
  )
}

function Sample({ setup }: { setup: Setup }) {
  const { topic } = setup
  // The bars move while the lines appear, and then rest.
  const [talking, setTalking] = useState(true)
  useEffect(() => {
    setTalking(true)
    const timer = setTimeout(() => setTalking(false), 4000)
    return () => clearTimeout(timer)
  }, [topic])
  return (
    <figure className="sheet overflow-hidden p-7">
      <figcaption className="hand flex items-center justify-between text-xl text-accent">A moment from the call <Presence state={talking ? 'Speaking' : 'Your turn'} silent /></figcaption>
      <AnimatePresence mode="wait">
        <motion.div key={topic} initial="hidden" animate="show" exit={{ opacity: 0 }} transition={{ staggerChildren: 0.35 }} className="space-y-4">
          <div className="my-6"><Glance setup={setup} /></div>
          {SAMPLES[topic].map((line, i) => (
            <motion.p key={line} variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }} className={i === 1 ? 'ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-note px-4 py-2 text-pen' : 'text-lg leading-snug font-bold'}>
              {line}
            </motion.p>
          ))}
        </motion.div>
      </AnimatePresence>
    </figure>
  )
}

const Past = ({ interviews }: { interviews: Interview[] }) => (
  <section className="mt-16">
    <h2 className="title mb-6 text-3xl">Your interviews</h2>
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {interviews.map((i, index) => (
        <li key={i.id} className="grid">
          <Note to={`/interview/${i.id}`} colour={ROUNDS[i.topic].colour} tilt={tiltOf(String(i.startedAt))} index={index}>
            <span className="title text-xl leading-tight">{i.report?.verdict ?? (i.endedAt ? 'Report is missing' : 'Not finished')}</span>
            <span className="mt-1 text-sm">{i.topic}, {i.level.toLowerCase()} level</span>
            <span className="hand mt-4 text-lg">{new Date(i.startedAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}</span>
          </Note>
        </li>
      ))}
    </ul>
  </section>
)
