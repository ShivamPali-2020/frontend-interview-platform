import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Folder } from '@/design/Folder'
import { Icon } from '@/design/Icon'
import { Pills } from '@/design/Pills'
import { textsOf, type Message } from '@/features/ai/config'
import { useSpeaker, useVoices } from '@/features/ai/voice'
import { CodeBlock } from '@/lab/Editor'
import { CALL, MINUTES, REPORT, TOPIC } from './example'
import { given, sheetOf, spoken, turns } from './interview'
import { PEOPLE, voiceFor } from './people'
import { Findings, Verdict } from './ReportPage'
import { Sheet, Transcript } from './Room'
import { Caller, Mirror, Round, type State } from './Stage'

const TICK = 80
/** Milliseconds for one letter that somebody says, and for the moment between two turns. */
const LETTER = 58
const BREATH = 700

const codeOf = (message: Message) => /<editor>\n([\s\S]*)\n<\/editor>/.exec(textsOf(message)[1] ?? '')?.[1]

/** The code while somebody types: only the part that differs grows. */
function typed(from: string, to: string, share: number) {
  let start = 0
  while (start < from.length && from[start] === to[start]) start++
  let end = 0
  while (end < Math.min(from.length, to.length) - start && from.at(-1 - end) === to.at(-1 - end)) end++
  return to.slice(0, start + Math.round((to.length - start - end) * share)) + to.slice(to.length - end)
}

/** A call that one can watch. It plays by itself, in the same parts as a real one, and ends with a report. */
export default function ExampleCall() {
  const [at, setAt] = useState(0)
  // How much of the current turn is over, from 0 to 1. A bit more is the moment before the next one.
  const [share, setShare] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [sound, setSound] = useState(false)
  const [place, setPlace] = useState<'notes' | 'work'>('notes')
  const [tab, setTab] = useState<'Task' | 'Conversation'>('Task')
  const voices = useVoices()
  const rishi = useSpeaker(voiceFor('Rishi', voices)?.name, () => {})
  const candidate = useSpeaker(voiceFor('Emma', voices)?.name, () => {})
  const spokenAt = useRef(-1)

  const turn = CALL[at]
  const mine = turn?.role === 'user'
  const words = turn ? spoken(turn) : ''
  const code = turn && codeOf(turn)
  const speaking = rishi.speaking || candidate.speaking

  useEffect(() => {
    if (!playing || !turn) return
    const length = Math.max(1800, words.length * LETTER)
    const timer = setTimeout(() => {
      if (share < 1 + BREATH / length) return setShare(share + TICK / length)
      if (sound && speaking) return setShare((old) => old + 1e-6)
      setAt(at + 1)
      setShare(0)
    }, TICK)
    return () => clearTimeout(timer)
  }, [playing, turn, words, share, sound, speaking, at])

  // With sound, every turn is read out once, from its beginning.
  useEffect(() => {
    if (!sound || !playing || !turn || spokenAt.current === at) return
    spokenAt.current = at
    ;(mine ? candidate : rishi).say(words, true)
    return () => {
      candidate.hush()
      rishi.hush()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sound, playing, at])

  // On a small screen, you see where something happens.
  useEffect(() => {
    if (!turn) return
    if (codeOf(turn)) setPlace('work')
    else if (turn.role === 'assistant' && Object.keys(given(turn)).length) setPlace('notes')
  }, [turn])

  function play(on: boolean, loud = sound) {
    spokenAt.current = -1
    setPlaying(on)
    setSound(loud)
    if (loud && on) setShare(0)
  }
  function restart() {
    setAt(0)
    setShare(0)
    play(true)
  }

  if (!turn)
    return (
      <div data-note="blue" className="mx-auto max-w-4xl space-y-14 px-5 py-12">
        <header>
          <p className="hand text-2xl text-accent">Example: the report after this call</p>
          <Verdict report={REPORT} />
          <p className="mt-6 flex flex-wrap gap-3"><Link to="/interview" className="btn-call px-6 py-3 text-base"><Icon name="phone" /> Now you</Link><button className="btn px-5 text-base" onClick={restart}>Watch it again</button></p>
        </header>
        <Findings report={REPORT} />
      </div>
    )

  const cut = (text: string) => text.slice(0, Math.ceil(text.length * Math.min(1, share)))
  const before = CALL.slice(0, at)
  const now: Message = { role: turn.role, content: [{ type: 'text', text: cut(mine ? words : textsOf(turn)[0]!) }] }
  const messages = [...before, now]
  const old = before.map(codeOf).findLast(Boolean) ?? ''
  const talking = share < 1
  const state: State = mine ? (code && share > 0.3 ? 'looking' : 'listening') : talking ? 'speaking' : 'resting'
  const person = { name: 'Rishi', face: 'Rishi' as const, colour: PEOPLE.Rishi.colour }
  const question = mine ? spoken(CALL[at - 1]!) : spoken(now)
  // The first message of a real call only opens it, so `turns` leaves it out.
  const said = turns([{ role: 'user', content: '…' }, ...messages]).filter((line) => line.text)

  return (
    <div data-full data-note="blue" className="call">
      <h1 className="sr-only">Example of a call: {TOPIC} with Rishi</h1>
      <div data-part="people" className="relative flex gap-3">
        <Caller person={person} state={playing ? state : 'resting'} className="size-19 sm:size-26 lg:h-[clamp(6.5rem,15vh,10rem)] lg:w-auto lg:flex-1" />
        <Mirror name="Candidate" hears={playing && mine && talking} className="max-lg:hidden lg:h-[clamp(6.5rem,15vh,10rem)] lg:flex-1" />
      </div>
      <div data-part="controls" className="flex flex-wrap items-center gap-2">
        <Pills label="What you see" options={['notes', 'work']} value={place} onChange={setPlace} show={(part) => (part === 'notes' ? 'Notes' : 'Editor')} className="-ml-1 gap-0! lg:hidden!" />
        <span className="hand rounded-md bg-note px-2 text-xl leading-snug text-pen">Example</span>
        <span className="text-sm font-semibold text-muted tabular-nums max-sm:hidden">minute {Math.round((at / CALL.length) * MINUTES)} of {MINUTES}</span>
        <span className="flex-1" />
        <Round label={sound ? 'Sound off' : 'Sound on'} icon="sound" aria-pressed={sound} onClick={() => play(playing, !sound)} />
        <Round label={playing ? 'Pause' : 'Go on'} icon={playing ? 'pause' : 'play'} onClick={() => play(!playing)} />
        <Link to="/interview" aria-label="Leave the example" title="Leave the example" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-[1.5px] border-fail bg-fail text-canvas hover:opacity-85 lg:w-14"><Icon name="hangUp" /></Link>
      </div>
      <div data-part="words" className="max-h-28 overflow-auto overscroll-contain lg:max-h-[22vh]">
        <p className={`leading-snug font-bold tracking-[-0.01em] text-pretty lg:text-[1.15rem] ${mine ? 'text-muted' : ''}`}>{question}</p>
      </div>
      <Folder label="Notes" tabs={['Task', 'Conversation']} value={tab} onChange={setTab} part="notes" className={place === 'notes' ? '' : 'max-lg:invisible'}>
        <div className="min-h-0 flex-1 overflow-auto overscroll-contain">
          {tab === 'Task' ? <Sheet sheet={sheetOf(messages)} screen="editor" name="Rishi" /> : <Transcript name="Rishi" you="Candidate" said={said} />}
        </div>
      </Folder>
      <Folder label="Shared tools" tabs={['Editor']} value="Editor" part="work" className={place === 'work' ? '' : 'max-lg:invisible'}>
        <div className="min-h-0 flex-1 overflow-auto">{code || old ? <CodeBlock code={code ? typed(old, code, Math.min(1, share)) : old} /> : <p className="p-5 text-muted">Here you write or draw. {person.name} sees it, too.</p>}</div>
      </Folder>
      <div data-part="answer">
        <p aria-label="What the candidate says" className="field min-h-19 overflow-hidden text-[0.95rem] leading-snug">{mine ? cut(words) : <span className="text-faint">The candidate listens.</span>}</p>
        <div className="mt-2 flex items-center gap-3">
          <div role="progressbar" aria-label="How much of the example is over" aria-valuenow={Math.round((at / CALL.length) * 100)} className="h-2 flex-1 overflow-hidden rounded-full border-[1.5px] border-edge"><div className="h-full bg-note transition-[width] duration-500" style={{ width: `${(at / CALL.length) * 100}%` }} /></div>
          <button className="btn" onClick={() => setAt(CALL.length)}>Skip to the report</button>
        </div>
      </div>
    </div>
  )
}
