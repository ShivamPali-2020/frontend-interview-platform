import { luck, simulation, type StageProps } from '@/kinds/designs/simulation'

type Way = 'poll' | 'long' | 'sse' | 'socket'
type Settings = { way: Way; every: number; people: number; gap: number; resume: boolean; write: boolean }

/** A minute, in seconds. The network of this one person is gone from here on. */
export const [END, GONE] = [60, 20]
/** A trip in one direction, in seconds. */
const TRIP = 0.05
/** What a person writes, three times in this minute. */
const WRITES = [8, 32, 48]
/** The news: about one in four seconds. */
export const NEWS = (() => {
  const chance = luck(5)
  const times: number[] = []
  for (let t = 2; t < END - 6; t += 2 + chance() * 4) times.push(Math.round(t * 10) / 10)
  return times
})()

function minute({ way, every, people, gap, resume, write }: Settings) {
  const back = GONE + gap
  const gone = (t: number) => gap > 0 && t >= GONE && t < back
  /** When the page asks by itself. */
  const polls = way === 'poll' ? Array.from({ length: Math.floor(END / every) + 1 }, (_, i) => (i + 1) * every).filter((t) => !gone(t)) : []
  const news = NEWS.map((at, id) => {
    // Without a question for what is missing, only the news of now comes. A page that asks for the whole state gets everything.
    if (way === 'poll') {
      const asked = polls.find((t) => t >= at)
      return { id, at, seen: asked === undefined ? Infinity : asked + 2 * TRIP }
    }
    if (gone(at)) return { id, at, seen: resume ? back + 3 * TRIP : Infinity }
    // The answer of a long poll ends its question. The next one is on its way for a moment.
    return { id, at, seen: at + (way === 'long' ? 2 * TRIP : TRIP) }
  })
  const writes = write ? WRITES : []
  /** Requests in one second, of everybody together. */
  const rate = way === 'poll' ? people / every : way === 'long' ? (people * NEWS.length) / END : 0
  const sends = write && way !== 'socket' ? (people * writes.length) / END : 0
  const lines = way === 'poll' ? 0 : people
  /** Answers with nothing new, of this one person. */
  const empty = polls.filter((t, i) => !NEWS.some((at) => at <= t && at > (polls[i - 1] ?? 0)))
  return { end: END, news, polls, empty, writes, requests: rate + sends, lines, back, gone, late: (t: number) => Math.max(0, ...news.filter(({ at }) => at <= t).map(({ at, seen }) => Math.min(seen, t) - at)), emptyRate: way === 'poll' ? (people / every) * (polls.length ? empty.length / polls.length : 0) : 0 }
}
type Run = ReturnType<typeof minute>
export const lostBy = ({ news }: Run, t: number) => news.filter(({ at, seen }) => seen === Infinity && at <= t).length
const count = (n: number) => Math.round(n).toLocaleString('en-US')

const it = simulation({
  knobs: {
    way: { label: 'The news comes by', value: 'poll', options: { poll: 'asking again and again', long: 'a question that waits', sse: 'a stream (SSE)', socket: 'a WebSocket' } },
    every: { label: 'Ask every', value: 10, from: 1, to: 30, show: (n) => `${n} s` },
    people: { label: 'People with this page open', value: 10_000, from: 1000, to: 100_000, step: 1000, show: count },
    gap: { label: 'In a tunnel for', value: 0, from: 0, to: 15, show: (n) => `${n} s` },
    resume: { label: 'After that, ask for what is missing', value: false },
    write: { label: 'People also write to each other', value: false },
  },
  run: (settings) => minute(settings),
  pace: 4,
  clock: (t) => `${t.toFixed(0)} s`,
  meters: [
    { label: 'The slowest news took', at: (run, t) => run.late(t), show: (n) => `${n.toFixed(1)} s`, limit: { over: 10, what: 'Ten seconds late. By then, the doors are closed.' } },
    { label: 'Requests in a second', at: ({ requests }) => requests, show: count, limit: { over: 9000, what: 'So many questions, and nearly every answer is “nothing new”.' } },
    { label: 'Lines that stay open', at: ({ lines }) => lines, show: count },
    { label: 'Never arrived', at: (run, t) => lostBy(run, t), limit: { over: 0, what: 'It was sent while nobody was there. Nobody sends it again.' } },
  ],
  goals: {
    empty: {
      task: 'Every second, your servers say “nothing new” 10,000 times.',
      why: 'Asking more often makes the news come sooner, and most questions are for nothing. The price grows with the people, not with the news.',
      reached: ({ emptyRate }) => emptyRate >= 10_000,
    },
    lost: {
      task: 'Nobody asks again and again. The network is gone for ten seconds or more, and still nothing is missing. News is on the screen within half a second.',
      why: 'An open line brings the news at once. But what is said while it is broken is gone. So each piece of news has a number, and after the gap the page asks: what came after number 7?',
      reached: ({ news, gone, end }, t, { gap, way }) => t === end && (way === 'sse' || way === 'socket') && gap >= 10 && news.every(({ at, seen }) => (gone(at) ? seen < Infinity : seen - at <= 0.5)),
    },
    write: {
      task: 'The same again, while people also write. The servers get no new request for it.',
      why: 'A WebSocket goes in both directions. With a stream, each message would be a request of its own, and for a few messages that is fine, too. The price is that you build more yourself: coming back, asking for what is missing, waiting when it is too much.',
      reached: ({ news, gone, requests, end }, t, { gap, way, write }) => t === end && way === 'socket' && write && gap >= 10 && requests === 0 && news.every(({ at, seen }) => (gone(at) ? seen < Infinity : seen - at <= 0.5)),
    },
  },
  moments: ({ back }) => (back > GONE ? [{ at: GONE, name: 'the tunnel begins' }, { at: back, name: 'back again' }] : []),
  model: 'A trip takes 50 ms. One line of 10,000 costs a server little, but it has to remember each of them. With a real network, a page often notices only later that it is gone.',
})
export default it
export type Props = StageProps<typeof it>
