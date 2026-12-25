import { simulation, type StageProps } from '@/kinds/designs/simulation'

export const TIME = 45
/** Minutes that you cannot turn: a few numbers, one click through the whole picture, and what a mistake or a surprise costs. */
const [COUNT, FOLLOW, REPAIR, CHANGE] = [3, 7, 7, 5]
/** Somewhere in the middle, the interviewer changes a requirement. */
const SURPRISE = 20
/** With fewer minutes of questions, you draw something that nobody has asked for. */
const ASK_ENOUGH = 4

export type Stop = 'Ask' | 'Count' | 'Draw' | 'Again' | 'Follow' | 'Dig' | 'Change' | 'Break' | 'Close'
export type Part = { stop: Stop; at: number; until: number }
/** What the interviewer writes down. */
export type Note = { at: number; text: string; good: boolean }
type Settings = { ask: number; draw: number; parts: number; dig: number; rest: number; surprise: boolean }

function interview({ ask, draw, parts: digs, dig, rest, surprise }: Settings) {
  const parts: Part[] = []
  const notes: Note[] = []
  let now = 0
  let isChanged = !surprise
  const note = (at: number, text: string, good = true) => void (at <= TIME && notes.push({ at, text, good }))

  /** Goes to the next stop. Only what is finished in time counts. */
  function stop(name: Stop, minutes: number, text?: string, good?: boolean) {
    if (minutes <= 0) return
    const until = now + minutes
    if (now < TIME) parts.push({ stop: name, at: now, until: Math.min(until, TIME) })
    if (text) note(until, text, good)
    now = until
    if (isChanged || now < SURPRISE || name === 'Close') return
    isChanged = true
    stop('Change', CHANGE, 'stays calm')
  }

  if (ask >= ASK_ENOUGH) note(ASK_ENOUGH, 'asks before drawing')
  stop('Ask', ask)
  stop('Count', COUNT, 'knows how large it is')
  stop('Draw', draw, draw < 5 ? 'hard to read' : draw > 12 ? 'gets lost in the picture' : 'a clear picture', draw >= 5 && draw <= 12)
  if (ask < ASK_ENOUGH) stop('Again', REPAIR, 'that was not the question', false)
  stop('Follow', FOLLOW, 'follows one click')
  // Two are enough. More of them bring nothing new.
  for (let i = 0; i < digs; i++) stop('Dig', dig, dig < 5 ? 'stays at the surface' : ['goes deep', 'and goes deep once more'][i], dig >= 5)
  // Two thirds for what can go wrong, and one third for the end.
  stop('Break', Math.round((rest * 2) / 3), rest >= 6 ? 'thinks of bad days' : undefined)
  stop('Close', rest - Math.round((rest * 2) / 3), 'says what it costs')

  if (now > TIME) note(TIME, 'we ran out of time', false)
  if (now < TIME - 4) note(now + 3, 'a long silence', false)
  return { parts, notes: notes.toSorted((a, b) => a.at - b.at), finished: now, end: TIME }
}

export type Run = ReturnType<typeof interview>
export const partAt = ({ parts }: Run, t: number) => parts.find(({ at, until }) => t >= at && t < until)
export const notesAt = ({ notes }: Run, t: number) => notes.filter(({ at }) => at <= t)
const good = (run: Run, t: number) => notesAt(run, t).filter(({ good }) => good).length
const bad = (run: Run, t: number) => notesAt(run, t).length - good(run, t)
const heardOf = (run: Run, stop: Stop, t: number) => run.parts.some((part) => part.stop === stop && part.at < t)

const minutes = (n: number) => (n === 1 ? '1 minute' : `${n} minutes`)

const it = simulation({
  knobs: {
    ask: { label: 'Questions at the start', value: 0, from: 0, to: 15, show: minutes },
    draw: { label: 'Drawing the big picture', value: 8, from: 2, to: 25, show: minutes },
    parts: { label: 'Parts that you go into', value: 1, from: 0, to: 4 },
    dig: { label: 'For each of these parts', value: 3, from: 2, to: 12, show: minutes },
    rest: { label: 'Kept for bad days and the end', value: 6, from: 0, to: 15, show: minutes },
    surprise: { label: 'A surprise in the middle', value: false },
  },
  run: (settings) => interview(settings),
  pace: 2.5,
  clock: (t) => `minute ${Math.min(TIME, Math.floor(t))}`,
  meters: [
    { label: 'Good notes', at: good, show: String },
    { label: 'Bad notes', at: bad, show: String, limit: { over: 0, what: 'Each of them is hard to repair.' } },
    { label: 'Minutes left', at: (_, t) => TIME - t, show: (n) => String(Math.ceil(n)) },
  ],
  goals: {
    late: {
      task: 'The time is over, and you have not said one word about what can go wrong.',
      why: 'This is the most common way to lose a good design. Drawing is fun, and nobody stops you. Then the last ten minutes are missing, and with them the part that shows experience.',
      reached: (run, t) => t >= TIME && !heardOf(run, 'Break', t),
    },
    whole: {
      task: 'You come to the end in time, and nobody writes down anything bad.',
      why: 'Four or five minutes of questions are not lost. They save the seven minutes in which you would draw everything again. And whoever knows how long each stop takes, does not have to hurry.',
      reached: (run, t) => t >= TIME && run.finished <= TIME && bad(run, t) === 0,
    },
    strong: {
      task: 'The same with a surprise in the middle. In the end, there are nine good notes.',
      why: 'A surprise is part of the plan, so it needs its own minutes. Two parts in depth show more than four at the surface. And the last minutes belong to bad days and to the price of your decisions.',
      reached: (run, t, { surprise }) => t >= TIME && surprise && run.finished <= TIME && bad(run, t) === 0 && good(run, t) === 9,
    },
  },
  moments: ({ parts, finished }) => [...parts.filter(({ stop }) => stop === 'Again' || stop === 'Change' || stop === 'Break').map(({ stop, at }) => ({ at, name: { Again: 'not the question', Change: 'the surprise', Break: 'bad days' }[stop as 'Again' | 'Change' | 'Break'] })), ...(finished < TIME ? [{ at: finished, name: 'the end' }] : [])],
  model: 'The notes and their limits are invented. Real interviewers write down other things, some lead you through the talk themselves, and 45 minutes can also be 60. But the time is always shorter than you think.',
})
export default it
export type Props = StageProps<typeof it>
