import { useLiveQuery } from 'dexie-react-hooks'
import { motion } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { Tick } from '@/design/board'
import { check, type Connection } from '@/features/ai/ask'
import { nameOf, providers, type Provider } from '@/features/ai/config'
import { Connect } from '@/features/ai/Connect'
import { Problem, Thinking } from '@/features/ai/ui'
import { canListen, useMic, useSpeaker, useVoices } from '@/features/ai/voice'
import { loadApp } from '@/kinds/apps/load'
import { boardKey } from '@/kinds/designs/board'
import { loadDesign } from '@/kinds/designs/load'
import { loadProblem } from '@/kinds/problems/load'
import { disconnect, switchTo, useAccount } from '@/lib/account'
import { addInterview, countDrawn, getAttempts, getDraft, getDrawn, getInterviews, isFullPass, saveDraft, type Interview } from '@/lib/db'
import { keyOf } from '@/lib/keys'
import { cardOf, type Card } from '@/lib/registry'
import type { Drawn } from './board'
import { Face } from './Face'
import { LOOKS, opening } from './interview'
import { ACCENTS, accentOf, accents, homeAccent, names, PEOPLE, voiceFor, type Accent, type Name } from './people'
import { hello, interviewer, withoutContacts } from './prompt'
import { DEFENCE, FREE, LENGTHS, LEVELS, ROUNDS, screenOf, STARTER, type Setup } from './rounds'
import { deal, textsIn } from './situations'
import { Caller, Mirror, Round, useCamera, type State } from './Stage'

const keys = <T extends object>(of: T) => Object.keys(of) as (keyof T)[]

/** Where the interviewers are from, as a note above their pictures. */
const FROM: Record<Accent, string> = { 'en-IN': 'India', 'en-US': 'United States', 'en-GB': 'Britain', 'en-AU': 'Australia' }

/** What to know about an AI before you choose it. */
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

/** An exercise that you have solved, with your last solution. */
type Solved = { card: Card; code: string }

export default function Interviews() {
  const [params] = useSearchParams()
  const slug = params.get('defend') ?? undefined
  const drawn = params.get('board') === 'mine' && params.get('design')
  const saved = useLiveQuery(async () => {
    const [past, resume, job, attempts, board] = await Promise.all([getInterviews(), paper('resume'), paper('job'), slug ? getAttempts(slug) : [], drawn ? getDraft(boardKey(drawn)) : undefined])
    return { past, papers: { resume, job }, code: attempts.findLast(isFullPass)?.code, board: board ? (JSON.parse(board.code) as Drawn[]) : [] }
  }, [slug, drawn])
  if (!saved) return null
  const card = cardOf(slug)
  if (card && !saved.code)
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="title text-5xl">Solve it first</h1>
        <p className="mt-4 text-lg text-muted">Then somebody calls you, and you defend what you wrote.</p>
        <Link className="btn-primary mt-8" to={card.path}>Open “{card.title}”</Link>
      </div>
    )
  return <Lobby key={slug} past={saved.past} saved={saved.papers} drawing={saved.board} solved={card && { card, code: saved.code! }} />
}

type LobbyProps = { past: Interview[]; saved: Papers; /** What you drew for the design that you come from. */ drawing: Drawn[]; solved?: Solved }

/** The room in front of the call: who calls, about what, and whether they can hear you. */
function Lobby({ past, saved, drawing, solved }: LobbyProps) {
  const navigate = useNavigate()
  const { person, services, logins, call } = useAccount()
  const last = past.at(-1)
  // The address names the round. From a design you come with its problem, and maybe with your own drawing.
  const [params, setParams] = useSearchParams()
  const design = cardOf(params.get('design') ?? undefined)
  const [chosen, setChosen] = useState<Setup>(() => ({
    topic: solved ? (solved.card.kind === 'problems' ? 'JavaScript' : 'Machine coding') : (keys(ROUNDS).find((topic) => topic === params.get('round')) ?? 'System design'),
    level: last?.level ?? 'Senior',
    minutes: LENGTHS.find((length) => length === (Number(params.get('minutes')) || (design ? 45 : last?.minutes))) ?? 30,
    byVoice: last?.byVoice ?? canListen,
    who: names.find((name) => name === params.get('who')) ?? last?.who,
    voice: last?.who && last.voice,
    accent: last?.accent ?? homeAccent(),
    watch: last?.watch ?? true,
    handsFree: last?.handsFree ?? true,
  }))
  const change = (changes: Partial<Setup>) => setChosen((s) => ({ ...s, ...changes }))
  const topic = chosen.topic
  // The texts stay here when you switch them off.
  const [papers, setPapers] = useState(saved)
  const [used, setUsed] = useState({ resume: !!(last ? last.resume : saved.resume), job: !!(last ? last.job : saved.job) })

  // Somebody who talks like you, and whose voice is on this computer.
  const voices = useVoices()
  const home = homeAccent()
  const near = names.toSorted((a, b) => Number(PEOPLE[b].accent === home) - Number(PEOPLE[a].accent === home))
  const fits = (name: Name) => accentOf(voiceFor(name, voices) ?? { name: '', lang: '' }) === PEOPLE[name].accent
  const who = chosen.who ?? near.find((name) => PEOPLE[name].accent === home && fits(name)) ?? near[0]!
  const voice = chosen.voice ?? voiceFor(who, voices)?.name

  const [connections, setConnections] = useState<Partial<Record<Provider, Connection>>>({})
  // The one that you tapped. If it is not connected, the page shows how to do that.
  const [wanted, setWanted] = useState<Provider>()
  const round = useRef(0)
  function connect() {
    const now = ++round.current
    setConnections({})
    setWanted(undefined)
    void check((provider, connection) => now === round.current && setConnections((all) => ({ ...all, [provider]: connection })))
  }
  // Also after you have connected one more, or one less.
  const connected = services.toSorted().join()
  useEffect(connect, [connected])
  const problemOf = (p: Provider) => (typeof connections[p] === 'object' ? connections[p] : undefined)
  // The first call is free. It is short, so there is no time to build an app, and nobody looks on.
  const [own, setOwn] = useState(false)
  const free = !!person && !services.length && call === 'free' && topic !== 'Machine coding' && !own
  // Yours, or the next one that you have connected, if its key does not work.
  const service = wanted ?? services.find((p) => !problemOf(p)?.setup) ?? services[0] ?? providers[0]!
  const problem = free ? undefined : problemOf(service)
  const ready = free || connections[service] === 'ready'
  function choose(provider: Provider) {
    setWanted(provider)
    if (services.includes(provider)) switchTo(provider)
  }
  const setup: Setup = { ...chosen, who, voice, provider: free ? 'call' : service, minutes: free ? FREE : solved ? DEFENCE : chosen.minutes, watch: chosen.watch && !free }

  const camera = useCamera()
  const [heard, setHeard] = useState('')
  const mic = useMic(setup.accent, setHeard)
  const speaker = useSpeaker(voice, () => mic.start())
  const trying = speaker.speaking || mic.listening
  function tryOut() {
    setHeard('')
    speaker.hush()
    mic.stop()
    if (!trying) speaker.say(`Hello, I am ${who}. Say something, and see if I understand you.`, true)
  }
  const state: State = speaker.speaking ? 'speaking' : mic.listening ? 'listening' : 'resting'

  const [joining, setJoining] = useState(false)
  async function join() {
    setJoining(true)
    if (!free) switchTo(service)
    const exercise = solved && (await (solved.card.kind === 'problems' ? loadProblem(solved.card) : loadApp(solved.card)))
    const code = solved?.code ?? (screenOf(topic) === 'project' ? JSON.stringify(STARTER) : '')
    const read = (name: keyof Papers) => (used[name] && !solved && !free ? withoutContacts(papers[name]) : '')
    const about = topic === 'System design' ? design : undefined
    const board = about ? drawing : []
    const full: Setup = { ...setup, resume: read('resume'), job: read('job'), problem: about && (await loadDesign(about)).call, prepared: board.length > 0, defends: solved?.card.slug }
    const drawn = deal(full, await getDrawn())
    await countDrawn(textsIn(drawn))
    const system = interviewer(full, past, drawn, exercise, solved?.card.kind)
    const id = await addInterview({ ...full, system, messages: opening({ ...full, code, board }, hello(full, exercise)), startedAt: Date.now(), used: 0, code, board, cost: 0 })
    navigate(`/interview/${id}`, { state: { camera: !!camera.stream } })
  }

  const why = !person || services.length ? undefined : call === 'used' ? 'You had your free call.' : call === 'full' ? `All free calls of today are taken. New ones come at ${midnight()}.` : call && topic === 'Machine coding' ? (solved ? 'This is more code than the free AI of this site can read.' : 'The free call is too short to build an app.') : undefined
  return (
    <div data-note={ROUNDS[topic].colour} className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-9 px-5 pt-7 pb-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:grid-rows-[auto_1fr]">
      <header>
        <h1 className="title text-5xl leading-[1.04] sm:text-6xl">
          {setup.minutes} minutes {solved ? <>about <span className="marker">your own code</span></> : <>of <span key={topic} className="marker">{topic}</span></>}, with {who}
        </h1>
        <p className="mt-5 max-w-prose text-lg text-pretty text-muted">
          {solved
            ? <>{who} has read your solution of “{solved.card.title}”. Say why you wrote it like this, and what breaks it. Then something changes.</>
            : <>A bit about you, and then “okay, let’s build something”. What to build stays next to your work. {who} asks back, and at the end you get a report, line by line.</>}
        </p>
      </header>

      <section aria-label="Before you join" className={`lg:col-start-2 lg:row-span-2 lg:row-start-1 ${ready ? 'lg:sticky lg:top-(--header) lg:self-start' : ''}`}>
        <div className="sheet p-3 sm:p-4">
          <div className="relative">
            <Caller key={who} person={{ name: who, face: who, colour: PEOPLE[who].colour }} state={state} className="aspect-16/11 w-full" />
            <div className="absolute right-2 bottom-2 w-1/4"><Mirror stream={camera.stream} hears={mic.listening} className="aspect-4/3 w-full shadow-lg" /></div>
          </div>
          <div className="flex items-center gap-2 pt-3">
            <p className="mr-auto leading-snug">{PEOPLE[who].about}<br /><span className="text-sm text-muted">{ACCENTS[PEOPLE[who].accent]}</span></p>
            {setup.byVoice && <Round label={trying ? 'Stop' : 'Hear them, and try your microphone'} icon={trying ? 'pause' : 'sound'} aria-pressed={trying} onClick={tryOut} />}
            <Round label={camera.stream ? 'Turn the camera off' : 'Turn the camera on. Only you see it'} icon={camera.stream ? 'camera' : 'cameraOff'} aria-pressed={!!camera.stream} onClick={camera.turn} />
          </div>
          {heard && <p className="mt-2 text-sm">{who} heard: {heard}</p>}
          {(mic.problem || camera.problem) && <p role="alert" className="mt-2 text-sm text-fail">{mic.problem || camera.problem}</p>}
          {ready && <button className="btn-call mt-4 w-full py-3 text-base" disabled={joining} onClick={join}>Join the call</button>}
          {!free && !connections[service] && <div className="mt-4"><Thinking label="Looking for your AI" /></div>}
          {problem && !problem.setup && <div className="mt-4"><Problem error={problem} onRetry={connect} /></div>}
          {free && <p className="mt-3 text-sm text-muted">This one is free, for {FREE} minutes. For longer ones, <button className="font-semibold text-accent underline underline-offset-3 hover:text-ink" onClick={() => setOwn(true)}>connect an AI of your own</button>.</p>}
          {ready && <p className="mt-3 text-sm text-faint">{setup.byVoice && 'Your browser turns your voice into text, and only the text is kept. Chrome sends the sound to Google for that. '}The picture of your camera never leaves this page.</p>}
        </div>
        {problem?.setup && (
          <div className="mt-6">
            {/* As long as no key works, the panel offers all of them. */}
            <Connect key={service} problem={why ?? problem.message} provider={service} broken={providers.filter((p) => problemOf(p)?.setup)} only={Object.values(connections).includes('ready')} onRetry={connect} />
          </div>
        )}
        {own && !services.length && <p className="mt-5 text-muted">Not now? <button className="font-bold text-accent underline underline-offset-4 hover:text-ink" onClick={() => setOwn(false)}>Take the free call</button> of {FREE} minutes.</p>}
        {!services.length && (!person || call !== 'free') && <p className="mt-5 text-muted">Not sure yet? <Link to="/interview/example" className="font-bold text-accent underline underline-offset-4 hover:text-ink">Watch an example</Link> of three minutes.{!person && !!logins.length && call === 'full' && ` All free calls of today are taken. New ones come at ${midnight()}.`}</p>}
      </section>

      <div className="space-y-6">
        <People near={near} home={home} value={who} onChange={(who) => change({ who, voice: undefined })} />
        {setup.byVoice && voices.length > 0 && !chosen.voice && !fits(who) && (
          <Hint>This browser has no {ACCENTS[PEOPLE[who].accent]} voice for {who}, so they borrow another one.{PEOPLE[who].accent === 'en-IN' && ' Microsoft Edge brings natural Indian voices.'}</Hint>
        )}
        {!solved && (
          <div className="space-y-2">
            <Choice label="Round" options={keys(ROUNDS)} value={topic} onChange={(topic) => change({ topic })} />
            <Hint>{ROUNDS[topic].about}</Hint>
            {design && topic === 'System design' && (
              <Hint>
                <span className="font-semibold text-ink">The problem is “{design.title}”{drawing.length > 0 && ', and your drawing is on the board'}.</span>{' '}
                <button className="font-semibold text-accent underline decoration-2 underline-offset-3 hover:text-ink" onClick={() => setParams({ round: topic }, { replace: true })}>Surprise me instead</button>
              </Hint>
            )}
          </div>
        )}
        <Choice label="Level" options={keys(LEVELS)} value={setup.level} onChange={(level) => change({ level })} />
        {!solved && !free && <Choice label="Length" options={LENGTHS} show={(n) => `${n} min`} value={setup.minutes} onChange={(minutes) => change({ minutes })} />}
        {!solved && !free && (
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
                ? `${nameOf(service)} gets this text${service === 'gemini' ? ', and without billing Google may use it to improve its products' : ''}. Email addresses, phone numbers and links are taken out first. Delete your name and address yourself, because the interview does not need them.`
                : 'Optional. With your résumé, they dig into what you built. With a job description, the problems come from that product.'}
            </Hint>
          </div>
        )}
        {!free && services.length > 0 && (
          <div className="space-y-2">
            <Choice label="Your AI" options={providers} show={(p) => <>{nameOf(p)}{services.includes(p) && <><Tick className="ml-1.5 inline size-3.5" /><span className="sr-only"> is connected</span></>}</>} value={service} onChange={choose} />
            {!problem?.setup && ABOUT[service] && <Hint>{ABOUT[service]}</Hint>}
            {keyOf(service) && (
              <Hint>
                It is your own, and that keeps this site free. The key is only in this browser, and nobody else uses it. Tap another one to switch, now or during the call.{' '}
                <button className="font-semibold text-accent underline underline-offset-3 hover:text-ink" onClick={() => disconnect(service)}>Disconnect {nameOf(service)}</button>
              </Hint>
            )}
          </div>
        )}
        <details className="group border-t-[1.5px] border-line pt-5">
          <summary className="flex w-fit items-baseline gap-3 marker:content-none hover:text-accent">
            <span className="shrink-0 font-bold">More settings</span>
            <span className="text-sm text-muted">{[setup.byVoice ? 'by voice' : 'by typing', setup.watch && 'looks on while you work'].filter(Boolean).join(', ')}</span>
            <span aria-hidden className="text-faint transition-transform group-open:rotate-45">+</span>
          </summary>
          <div className="space-y-5 pt-5">
            {!free && (
              <div className="space-y-2">
                <Choice label="Looks on" options={['While I work', 'Only when I answer']} value={setup.watch ? 'While I work' : 'Only when I answer'} onChange={(when) => change({ watch: when === 'While I work' })} />
                {setup.watch && <Hint>When you pause, {who} reads what you wrote or drew, and speaks up if it matters. That is one request each time, and at most {LOOKS} in a call.</Hint>}
              </div>
            )}
            <Choice label="Answer" options={canListen ? ['By voice', 'By typing'] : ['By typing']} value={setup.byVoice ? 'By voice' : 'By typing'} onChange={(by) => change({ byVoice: by === 'By voice' })} />
            {!canListen && <Hint>This browser cannot listen to you. In Chrome, Edge and Safari you can also answer by voice.</Hint>}
            {setup.byVoice && (
              <div className="flex flex-wrap gap-4 text-sm sm:ml-[5.75rem]">
                <Select label="You speak" options={Object.entries(ACCENTS)} value={setup.accent} onChange={(accent) => change({ accent })} />
                {voices.length > 0 && <Select label={`${who} sounds like`} options={voices.map((v) => [v.name, v.name])} value={voice ?? ''} onChange={(voice) => change({ who, voice })} />}
              </div>
            )}
          </div>
        </details>
      </div>
    </div>
  )
}

/** When the free calls of this site begin again: midnight UTC, on your own clock. */
const midnight = () => new Date(new Date().setUTCHours(24, 0, 0, 0)).toLocaleTimeString(undefined, { timeStyle: 'short' })

/** Who calls you. Those who talk like you come first. */
const People = ({ near, home, value, onChange }: { near: Name[]; home: Accent; value: Name; onChange: (name: Name) => void }) => (
  <div role="group" aria-label="Interviewer" className="flex flex-wrap gap-x-6 gap-y-4">
    {accents.toSorted((a, b) => Number(b === home) - Number(a === home)).map((accent) => (
      <div key={accent}>
        <p className="hand mb-1 text-lg leading-tight text-accent">{FROM[accent]}</p>
        <div className="flex gap-2">
          {near.filter((name) => PEOPLE[name].accent === accent).map((name) => (
            <button key={name} aria-pressed={name === value} title={PEOPLE[name].about} onClick={() => onChange(name)} className="group w-16 text-center">
              <span data-note={PEOPLE[name].colour} className="block aspect-square overflow-hidden rounded-2xl border-[1.5px] border-edge bg-note transition-[translate,box-shadow] duration-300 ease-spring group-hover:-translate-y-1 group-aria-pressed:shadow-[0_0_0_3px_var(--color-you)]"><Face name={name} /></span>
              <span className="mt-1.5 block text-sm font-semibold text-muted group-aria-pressed:text-ink">{name}</span>
            </button>
          ))}
        </div>
      </div>
    ))}
  </div>
)

const Hint = ({ children }: { children: ReactNode }) => <p className="max-w-prose text-sm text-muted sm:ml-[5.75rem]">{children}</p>

const Select = ({ label, options, value, onChange }: { label: string; options: [string, string][]; value: string; onChange: (value: string) => void }) => (
  <label className="grid gap-1 text-muted">
    {label}
    <select className="field max-w-60" value={value} onChange={(e) => onChange(e.target.value)}>{options.map(([value, name]) => <option key={value} value={value}>{name}</option>)}</select>
  </label>
)

type ChoiceProps<T> = { label: string; options: T[]; value: T; show?: (option: T) => ReactNode; onChange: (option: T) => void }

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
