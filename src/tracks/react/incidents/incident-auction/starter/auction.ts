/** The auction at one moment. The server sends all of it with every change. */
export type Auction = {
  /** When the server was started, as a number. It is higher after every start. */
  session: number
  /** Counts the changes. It begins at 1 when the server starts. */
  version: number
  price: number
  bidder: string
}

export const STEP = 1000

let now: Auction = { session: 1, version: 1, price: 40_000, bidder: 'nobody yet' }
const listeners = new Set<(auction: Auction) => void>()

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function change(price: number, bidder: string) {
  now = { ...now, version: now.version + 1, price, bidder }
  const sent = now
  // The network is not fair: every fourth message takes much longer than the others.
  setTimeout(() => listeners.forEach((listener) => listener(sent)), sent.version % 4 === 0 ? 2600 : 80)
}

/** Asks how the auction stands. The answer says how it was when the server got the question. */
export async function load() {
  const answer = now
  await wait(2000)
  return answer
}

/** Calls `listener` with every change. The function that comes back ends it. */
export function subscribe(listener: (auction: Auction) => void) {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

/** Offers a price. The answer says how the auction stood after it. */
export async function bid(price: number) {
  if (price > now.price) change(price, 'You')
  const answer = now
  await wait(1500)
  return answer
}

/** For us: the server starts again. The highest offer is saved, and the counting begins at 1. */
export function restart() {
  now = { ...now, session: now.session + 1, version: 0 }
  change(now.price, now.bidder)
}

const OTHERS = ['Ines', 'Vikram', 'Grace']
setInterval(() => now.price < 400_000 && change(now.price + STEP, OTHERS[now.version % 3]!), 1700)
