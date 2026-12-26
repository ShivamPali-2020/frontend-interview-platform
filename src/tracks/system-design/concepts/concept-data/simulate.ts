import { simulation, type StageProps } from '@/kinds/designs/simulation'

type Way = 'chain' | 'together' | 'one'
type Settings = { way: Way; rows: number; trip: number; http2: boolean; slow: number; apart: boolean }
/** One question, from the browser to a server and back. */
export type Ask = { name: string; from: number; to: number; row?: number; kind: 'list' | 'row' | 'parcel' | 'all'; waited: number }

/** What a service needs for one answer, in milliseconds. */
const WORK = 40
/** A browser opens so many connections to one address with HTTP/1.1. */
const LINES = 6

function page({ way, rows, trip, http2, slow, apart }: Settings) {
  const asks: Ask[] = []
  const list = trip + WORK
  if (way === 'one') {
    // Next to the data, the way between two servers is short. The slowest one decides.
    const parcel = Math.max(WORK, slow)
    const own = trip + 3 * WORK
    asks.push({ name: 'everything', from: 0, to: apart ? own : Math.max(own, trip + 2 * WORK + parcel), kind: 'all', waited: 0 })
    if (apart) asks.push({ name: 'where is it?', from: 0, to: trip + WORK + parcel, kind: 'parcel', waited: 0 })
  } else {
    asks.push({ name: 'my orders', from: 0, to: list, kind: 'list', waited: 0 })
    let free = Array.from({ length: http2 ? rows + 1 : LINES }, () => list)
    let last = list
    const ask = (name: string, kind: Ask['kind'], work: number, row?: number) => {
      if (way === 'chain') {
        asks.push({ name, from: last, to: last + trip + work, kind, row, waited: last - list })
        last += trip + work
        return
      }
      const line = free.indexOf(Math.min(...free))
      const from = free[line]!
      asks.push({ name, from, to: from + trip + work, kind, row, waited: from - list })
      free = free.with(line, from + trip + work)
    }
    for (let row = 0; row < rows; row++) ask(`order ${row + 1}`, 'row', WORK, row)
    ask('where is it?', 'parcel', Math.max(WORK, slow))
  }
  /** When a row, and when the place of the parcel is on the page. If one part waits for all, everything comes at once. */
  const complete = Math.max(...asks.map(({ to }) => to))
  const orders = asks.filter(({ kind }) => kind !== 'parcel')
  const readable = apart ? Math.max(...orders.map(({ to }) => to)) : complete
  const rowAt = (row: number) => (!apart ? complete : (asks.find((it) => it.row === row) ?? orders[0]!).to)
  const parcelAt = apart ? asks.find(({ kind }) => kind === 'parcel')!.to : complete
  return { asks, complete, readable, rowAt, parcelAt, rows, end: complete + 700 }
}

const seconds = (ms: number) => `${(ms / 1000).toFixed(1)} s`

const it = simulation({
  knobs: {
    way: { label: 'The page asks', value: 'chain', options: { chain: 'one after the other', together: 'everything at once', one: 'one question for all' } },
    rows: { label: 'Orders in the list', value: 8, from: 1, to: 30 },
    trip: { label: 'There and back', value: 100, from: 20, to: 600, step: 20, show: (n) => `${n} ms` },
    http2: { label: 'HTTP/2: many questions on one line', value: false },
    slow: { label: 'The service for parcels needs', value: 40, from: 40, to: 4000, step: 60, show: (n) => (n < 1000 ? `${n} ms` : seconds(n)) },
    apart: { label: 'Show each part as soon as it is there', value: false },
  },
  run: (settings) => page(settings),
  pace: 700,
  clock: seconds,
  meters: [
    { label: 'The orders can be read after', at: ({ readable }, t) => Math.min(t, readable), show: seconds, limit: { over: 3000, what: 'More than three seconds, and nothing to read.' } },
    { label: 'Requests so far', at: ({ asks }, t) => asks.filter(({ from }) => from <= t).length },
    { label: 'Waiting for a free line', at: ({ asks }, t) => asks.filter(({ from, waited }) => from > t && waited > 0 && t >= from - waited).length },
  ],
  goals: {
    chain: {
      task: 'The page needs ten seconds, although every single answer is quick.',
      why: 'Each question waits for the answer before it. So the trips add up, and the way costs more than all the work. That is a waterfall.',
      reached: ({ readable }, t, { slow, trip }) => slow <= 100 && trip <= 400 && t >= 10_000 && t <= readable,
    },
    far: {
      task: 'A far server, 400 ms there and back, and 20 orders or more. Everything can be read after a second.',
      why: 'Whoever puts the answers together sits next to the data now. So there is only one long trip. A server for one screen is called a BFF, and GraphQL answers in one trip, too.',
      reached: ({ readable }, t, { rows, trip }) => trip >= 400 && rows >= 20 && readable <= 1000 && t >= readable,
    },
    slow: {
      task: 'The service for parcels needs three seconds today. The orders can still be read within a second, with at most three requests.',
      why: 'One question for all is only as quick as its slowest part. So this part gets a question of its own, and a place of its own on the page. The rest does not wait for it.',
      reached: ({ readable, asks }, t, { slow, rows }) => slow >= 3000 && rows >= 8 && readable <= 1000 && asks.length <= 3 && t >= readable,
    },
  },
  moments: ({ readable, complete }) => [{ at: readable, name: 'the orders can be read' }, { at: complete, name: 'complete' }].filter(({ at }, i, all) => !i || at !== all[0]!.at),
  model: 'Every service needs 40 ms, and the browser opens six lines at a time with HTTP/1.1. The first question also needs a connection, which is left out here.',
})
export default it
export type Props = StageProps<typeof it>
