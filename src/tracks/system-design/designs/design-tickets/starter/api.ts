export type Seat = { id: string; isFree: boolean }
/** A seat that is yours until `until`. Both times come from the clock of the server, in milliseconds. */
export type Hold = { id: string; seat: string; until: number; now: number }
export type Result = 'paid' | 'refused' | 'expired'

/** Somebody else has this seat. */
export class Taken extends Error {}

/** The time until the next try, in milliseconds. */
export const WAIT = 2000

let count = 0
export const newKey = () => `payment-${++count}`

// The server. Its clock is a few hours away from yours, and other people buy, too.
const clock = () => Date.now() - 5 * 3_600_000 - 42_000
const HOLD_FOR = 45_000
const travel = () => new Promise((resolve) => setTimeout(resolve, 300 + Math.random() * 500))
const seats = new Map<string, { by?: string; until: number }>(['A', 'B', 'C'].flatMap((row) => [1, 2, 3, 4, 5, 6].map((n) => [`${row}${n}`, { until: 0 }])))
const holds = new Map<string, string>()
const paid = new Map<string, Result>()

const isFree = (id: string) => seats.get(id)!.until < clock()
setInterval(() => {
  const free = [...seats.keys()].filter(isFree)
  const next = free[Math.floor(Math.random() * free.length)]
  if (free.length > 5 && next) seats.set(next, { until: clock() + 20_000 * Math.random() + 5000 })
}, 1500)

export async function loadSeats(): Promise<Seat[]> {
  await travel()
  return [...seats.keys()].map((id) => ({ id, isFree: isFree(id) }))
}

/** Holds a free seat for you. Throws `Taken` if somebody was faster. */
export async function hold(seat: string): Promise<Hold> {
  await travel()
  if (!isFree(seat)) throw new Taken('Somebody was faster')
  const id = `hold-${++count}`
  const until = clock() + HOLD_FOR
  seats.set(seat, { by: id, until })
  holds.set(id, seat)
  return { id, seat, until, now: clock() }
}

/** Gives a seat back. It does not matter if its time is over already. */
export async function release(id: string): Promise<void> {
  await travel()
  const seat = holds.get(id)
  if (seat && seats.get(seat)!.by === id) seats.set(seat, { until: 0 })
}

/** Pays for a seat that you hold. The same `key` is never charged twice. Throws if no answer arrives, and then nobody knows. */
export async function pay(id: string, key: string): Promise<Result> {
  await travel()
  if (!paid.has(key)) {
    const seat = seats.get(holds.get(id)!)!
    const result = seat.by !== id || seat.until < clock() ? 'expired' : Math.random() < 0.3 ? 'refused' : 'paid'
    if (result === 'paid') { seat.until = Infinity; console.log(`the bank takes the money (${key})`) }
    paid.set(key, result)
  }
  if (Math.random() < 0.5) throw new Error('No answer')
  return paid.get(key)!
}
