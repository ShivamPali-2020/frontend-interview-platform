import { simulation, type StageProps } from '@/kinds/designs/simulation'

export const SEATS = 40_000
/** With more people than this inside, the shop gets slow. With four times as many, it falls over. */
export const ROOM = 25_000
/** Minutes. People arrive in the first two, choose for one, and need between one and four to pay. */
const [STEP, ARRIVE, CHOOSE, PAY_FROM, PAY_TO] = [0.05, 2, 1, 1, 4]
/** So many people hold a seat and then change their mind. So many payments get no answer. */
const [LEAVE, SILENT] = [0.2, 0.04]
const LONGEST = 45

type Settings = { fans: number; room: boolean; rate: number; hold: number; key: boolean }
/** Seats that were taken in the same moment. */
type Batch = { at: number; seats: number; paid: number }
/** How things stand at one moment. */
type Moment = { outside: number; choosing: number; paying: number; held: number; sold: number; thrown: number; twice: number; down: boolean }

function sale({ fans, room, rate, hold, key }: Settings) {
  const all = fans * 100_000
  const now: Moment = { outside: 0, choosing: 0, paying: 0, held: 0, sold: 0, thrown: 0, twice: 0, down: false }
  let batches: Batch[] = []
  const moments: Moment[] = [{ ...now }]
  let soldOut = Infinity
  let down = Infinity

  for (let step = 1; step * STEP <= LONGEST; step++) {
    const t = step * STEP
    now.outside += t <= ARRIVE + 1e-9 ? (all * STEP) / ARRIVE : 0
    const isOver = soldOut < Infinity
    const free = SEATS - now.sold - now.held
    // Nobody is let in while there is nothing to choose from.
    const enter = isOver ? 0 : Math.min(now.outside, room ? (free > now.choosing ? rate * STEP : 0) : Infinity)
    now.outside -= enter
    now.choosing += enter

    const slow = Math.max(1, (now.choosing + now.paying) / ROOM)
    if (slow > 4) down = Math.min(down, t)
    now.down = down < Infinity
    if (!now.down && !isOver) {
      const seats = Math.min(free, (now.choosing * STEP) / (CHOOSE * slow))
      now.choosing -= seats
      now.held += seats
      // Whoever leaves, leaves at once. The seat does not know that.
      now.paying += seats * (1 - LEAVE)
      batches.push({ at: t, seats, paid: 0 })

      batches = batches.filter((batch) => {
        const age = t - batch.at
        const share = Math.max(0, Math.min(1, (Math.min(age, hold) / slow - PAY_FROM) / (PAY_TO - PAY_FROM)))
        const paid = Math.max(batch.paid, batch.seats * (1 - LEAVE) * share)
        const more = paid - batch.paid
        batch.paid = paid
        now.sold += more
        now.held -= more
        now.paying -= more
        now.twice += key ? 0 : more * SILENT
        if (age < hold - 1e-9) return true
        // The time is over. Who was still paying has to look for another seat.
        const late = batch.seats * (1 - LEAVE) - paid
        now.held -= batch.seats - paid
        now.paying -= late
        now.choosing += late
        now.thrown += late
        return false
      })
      if (now.sold >= SEATS * 0.995) soldOut = t
    }
    if (isOver) now.choosing = Math.max(0, now.choosing - ROOM * STEP)
    moments.push({ ...now })
    if (t > Math.min(soldOut, down) + (now.down ? 4 : 2)) break
  }
  return { moments, soldOut, down, end: (moments.length - 1) * STEP }
}

type Run = ReturnType<typeof sale>
export const at = ({ moments }: Run, t: number) => moments[Math.min(moments.length - 1, Math.max(0, Math.round(t / STEP)))]!
export const insideOf = ({ choosing, paying }: Moment) => choosing + paying
const most = (run: Run, value: (moment: Moment) => number) => Math.max(...run.moments.map(value))
const number = (n: number) => Math.round(n).toLocaleString('en')
/** Everything is sold, and the shop was never slow. */
const isGood = (run: Run, t: number, fans: number) => fans === 15 && run.soldOut <= 30 && t >= run.soldOut && most(run, insideOf) <= ROOM

const it = simulation({
  knobs: {
    fans: { label: 'Fans at twelve o’clock', value: 1, from: 1, to: 15, show: (n) => `${n} lakh` },
    room: { label: 'A waiting room before the shop', value: false },
    rate: { label: 'It lets in', value: 10_000, from: 1000, to: 20_000, step: 1000, show: (n) => `${number(n)} a minute` },
    hold: { label: 'A seat is held for', value: 2, from: 1, to: 15, show: (n) => (n === 1 ? '1 minute' : `${n} minutes`) },
    key: { label: 'Every payment has a key', value: false },
  },
  run: (settings) => sale(settings),
  pace: 2,
  clock: (t) => `12:${String(Math.floor(t) % 60).padStart(2, '0')}`,
  meters: [
    { label: 'People in the shop', at: (run, t) => insideOf(at(run, t)), show: number, limit: { over: ROOM, what: 'The shop is slow. With four times as many, it falls over.' } },
    { label: 'Seats sold', at: (run, t) => at(run, t).sold, show: number },
    { label: 'Lost their seat while paying', at: (run, t) => at(run, t).thrown, show: number, limit: { over: 0.5, what: 'They had the card in their hand.' } },
    { label: 'Paid twice', at: (run, t) => at(run, t).twice, show: number, limit: { over: 0.5, what: 'Tomorrow, all of them will call.' } },
  ],
  goals: {
    crash: {
      task: 'The shop falls over, and nobody can buy anything any more.',
      why: 'More people inside make every page slower. So everybody stays longer, and that makes it even fuller. A shop does not get a little too full. It tips over.',
      reached: (run, t) => t >= run.down,
    },
    sold: {
      task: '15 lakh fans: after half an hour or less, all seats are sold, and the shop was never slow.',
      why: 'The waiting room turns a wave into a stream. Too narrow, and the evening gets long. Too wide, and it is as if there were no door at all.',
      reached: (run, t, { fans }) => isGood(run, t, fans),
    },
    fair: {
      task: 'The same again. This time nobody loses a seat while paying, and nobody pays twice.',
      why: 'A short hold punishes slow people, and a long one keeps seats for people who have left. And with a key, a payment can be repeated until there is an answer, because the second one is recognised.',
      reached: (run, t, { fans }) => isGood(run, t, fans) && most(run, ({ thrown, twice }) => thrown + twice) < 0.5,
    },
  },
  moments: ({ soldOut, down, end }) => [{ at: ARRIVE, name: 'everybody is there' }, { at: down, name: 'the shop is down' }, { at: soldOut, name: 'sold out' }].filter(({ at }) => at < end).toSorted((a, b) => a.at - b.at),
  model: 'One seat for each person. One of five changes their mind, 4 of 100 payments get no answer, and the numbers for the shop are invented. A real one has to be tested with pretend visitors.',
})
export default it
export type Props = StageProps<typeof it>
