import { useLiveQuery } from 'dexie-react-hooks'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { check, type Connection } from '../ai/ask'
import { providers, type Provider } from '../ai/config'
import { interviewer, LEVELS, opening, TOPICS, type Setup } from '../ai/interview'
import { Presence } from '../ai/Presence'
import { Connect, nameOf, Problem, Thinking } from '../ai/ui'
import { canListen, useMic, useSpeaker, useVoices } from '../ai/voice'
import { addInterview, getInterviews, type Interview } from '../db'
import { hue } from '../Scene'

const keys = <T extends object>(of: T) => Object.keys(of) as (keyof T)[]

const ACCENTS = { 'en-IN': 'Indian English', 'en-US': 'American English', 'en-GB': 'British English', 'en-AU': 'Australian English' }

/** How each topic sounds: a question, a quick answer, and what the interviewer makes of it. */
const SAMPLES: Record<Setup['topic'], [string, string, string]> = {
  JavaScript: ['Your search box asks the server on every key. How do you stop an old answer from replacing a new one?', 'I would debounce the input.', 'That sends fewer requests. Can two of them still overlap?'],
  React: ['This list renders again on every key. What do you do?', 'I would wrap each row in memo.', 'Every row gets an arrow function as onClick. What does memo compare?'],
  'System design': ['Design the live map of a delivery app.', 'I would open a socket for every rider.', 'There are four hundred riders in view, on an old phone with a weak signal. What changes?'],
}

export function Interviews() {
  const past = useLiveQuery(getInterviews)
  return past && <Lobby past={past} />
}

function Lobby({ past }: { past: Interview[] }) {
  const navigate = useNavigate()
  const last = past.at(-1)
  const [setup, setSetup] = useState<Setup>(() => ({
    topic: last?.topic ?? 'React',
    level: last?.level ?? 'Senior',
    minutes: last?.minutes ?? 30,
    byVoice: last?.byVoice ?? canListen,
    voice: last?.voice,
    accent: last?.accent ?? (navigator.language in ACCENTS ? navigator.language : 'en-US'),
    provider: last?.provider,
  }))
  const change = (changes: Partial<Setup>) => setSetup((s) => ({ ...s, ...changes }))

  const [connections, setConnections] = useState<Partial<Record<Provider, Connection>>>({})
  function connect() {
    setConnections({})
    void check((provider, connection) => setConnections((all) => ({ ...all, [provider]: connection })))
  }
  useEffect(connect, [])
  const problemOf = (p: Provider) => (typeof connections[p] === 'object' ? connections[p] : undefined)
  // Until you choose one, the first service with a key.
  const provider = setup.provider ?? providers.find((p) => !problemOf(p)?.setup) ?? 'claude'
  const problem = problemOf(provider)
  const choose = (provider: Provider) => change({ provider })

  async function start() {
    const id = await addInterview({ ...setup, provider, system: interviewer(setup, past), messages: [opening(setup.minutes)], startedAt: Date.now(), used: 0, code: '', cost: 0 })
    navigate(`/interview/${id}`)
  }

  return (
    <div style={hue(setup.topic)} className="mx-auto max-w-6xl px-5 pt-12 pb-16">
      <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div>
          <h1 className="font-display text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl">
            {setup.minutes} minutes on <span className="text-accent transition-colors">{setup.topic}</span>, at {setup.level.toLowerCase()} level
          </h1>
          <p className="mt-4 max-w-prose text-muted">{nameOf(provider)} asks one question at a time and follows up on what you say. When the call is over, you get a report: what was right, what was missing, and what to learn next.</p>
          <div className="my-9 space-y-5">
            <Choice label="Topic" options={keys(TOPICS)} value={setup.topic} onChange={(topic) => change({ topic })} />
            <Choice label="Level" options={keys(LEVELS)} value={setup.level} onChange={(level) => change({ level })} />
            <Choice label="Length" options={[15, 30, 45]} show={(n) => `${n} minutes`} value={setup.minutes} onChange={(minutes) => change({ minutes })} />
            <div className="space-y-2">
              <Choice label="Interviewer" options={providers} show={nameOf} value={provider} onChange={choose} />
              {provider === 'gemini' && !problem?.setup && <p className="text-sm text-faint sm:ml-[5.75rem]">Without billing it is free up to a limit, and Google may use what you say to improve its products.</p>}
            </div>
            <Choice label="Answer" options={canListen ? ['By voice', 'By typing'] : ['By typing']} value={setup.byVoice ? 'By voice' : 'By typing'} onChange={(by) => change({ byVoice: by === 'By voice' })} />
            {setup.byVoice && <VoiceCheck setup={setup} onChange={change} />}
            {!canListen && <p className="text-sm text-muted">This browser cannot listen to you. In Chrome you can also answer by voice.</p>}
          </div>
          {connections[provider] === 'ready' && <button className="btn-primary px-5 py-2.5 text-base" onClick={start}>Start the interview</button>}
          {!connections[provider] && <Thinking label="Looking for your key" />}
          {problem && !problem.setup && <Problem error={problem} onRetry={connect} />}
        </div>
        {/* As long as no key works, the panel offers all of them. */}
        {problem?.setup ? <Connect problem={problem.message} provider={provider} onChoose={Object.values(connections).includes('ready') ? undefined : choose} onRetry={connect} /> : <Sample topic={setup.topic} />}
      </div>
      {past.length > 0 && <Past interviews={past.toReversed()} />}
    </div>
  )
}

type ChoiceProps<T> = { label: string; options: T[]; value: T; show?: (option: T) => string; onChange: (option: T) => void }

function Choice<T extends string | number>({ label, options, value, show = String, onChange }: ChoiceProps<T>) {
  return (
    <div role="group" aria-label={label} className="grid gap-x-5 gap-y-2 text-sm sm:grid-cols-[4.5rem_minmax(0,1fr)] sm:items-center">
      <span className="text-muted">{label}</span>
      <div className="flex flex-wrap gap-1">
        {options.map((option) => (
          <button key={option} aria-pressed={option === value} onClick={() => onChange(option)} className={`relative rounded-full px-3.5 py-1.5 ${option === value ? 'font-medium text-canvas' : 'text-muted hover:text-ink'}`}>
            {option === value && <motion.span layoutId={label} className="absolute inset-0 rounded-full bg-accent" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
            <span className="relative">{show(option)}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

/** Choose a voice and an accent, and hear whether both directions work. */
function VoiceCheck({ setup, onChange }: { setup: Setup; onChange: (changes: Partial<Setup>) => void }) {
  const voices = useVoices()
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
    <div className="max-w-prose rounded-2xl border border-line bg-panel p-4 text-sm sm:ml-[5.75rem]">
      <div className="flex flex-wrap items-end gap-3">
        {voices.length > 0 && (
          <label className="grid gap-1 text-muted">
            Voice
            <select className="field max-w-52" value={setup.voice ?? voices.find((v) => v.default)?.name ?? ''} onChange={(e) => onChange({ voice: e.target.value })}>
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
      <p className="mt-3 text-faint">Chrome sends your voice to Google to turn it into text. This app keeps only the text, and you can correct it before you send it.</p>
    </div>
  )
}

function Sample({ topic }: { topic: Setup['topic'] }) {
  // The bars move while the lines appear, and then rest.
  const [talking, setTalking] = useState(true)
  useEffect(() => {
    setTalking(true)
    const timer = setTimeout(() => setTalking(false), 4000)
    return () => clearTimeout(timer)
  }, [topic])
  return (
    <figure className="overflow-hidden rounded-3xl border border-line bg-[radial-gradient(90%_70%_at_50%_0%,color-mix(in_oklab,var(--color-accent)_18%,transparent),transparent)] p-7 transition-colors">
      <figcaption className="text-sm text-muted">How it sounds</figcaption>
      <div className="my-6 flex justify-center"><Presence state={talking ? 'Speaking' : 'Your turn'} big silent /></div>
      <AnimatePresence mode="wait">
        <motion.div key={topic} initial="hidden" animate="show" exit={{ opacity: 0 }} transition={{ staggerChildren: 0.35 }} className="space-y-4">
          {SAMPLES[topic].map((line, i) => (
            <motion.p key={line} variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }} className={i === 1 ? 'border-l-2 border-line pl-4 text-muted' : 'font-display text-xl leading-snug font-medium'}>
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
    <h2 className="mb-4 font-display text-2xl font-semibold tracking-tight">Your interviews</h2>
    <ul className="divide-y divide-line border-y border-line">
      {interviews.map((i) => (
        <li key={i.id} style={hue(i.topic)}>
          <Link to={`/interview/${i.id}`} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 py-4 hover:text-accent sm:grid-cols-[9rem_minmax(0,1fr)_auto]">
            <span className="text-sm text-muted max-sm:order-3">{new Date(i.startedAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}</span>
            <span className="font-medium"><span className="text-accent">{i.topic}</span>, {i.level.toLowerCase()} level</span>
            <span className="text-sm text-muted">{i.report?.verdict ?? (i.endedAt ? 'Report is missing' : 'Not finished')}</span>
          </Link>
        </li>
      ))}
    </ul>
  </section>
)
