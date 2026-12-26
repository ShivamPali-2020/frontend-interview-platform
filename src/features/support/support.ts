import type { Settings } from '@/lib/db'
import { startOfDay } from '@/lib/db'

/** How people can support the site. Everybody can see all of it. */
export const SUPPORT = {
  /** Your UPI ID, such as name@bank. The code to scan is made from it. */
  upi: 'pali.shivam1998@okhdfcbank',
  /** The name that the payment app shows. It has to be the one at your bank. */
  name: 'Shivam Ramesh Pali',
  /** The address of a page for people without UPI, such as https://buymeacoffee.com/your-name. Empty, and nothing shows. */
  coffee: '',
}

/** The plates for the bar, in rupees. The heaviest is the largest. */
export const PLATES = [
  { name: 'Chai', rupees: 20, colour: '#ffd2a8' },
  { name: 'Samosa', rupees: 50, colour: '#ffe27a' },
  { name: 'Coffee', rupees: 100, colour: '#cdf0bd' },
  { name: 'Thali', rupees: 250, colour: '#bfe0ff' },
  { name: 'Pizza', rupees: 500, colour: '#ffc2d8' },
] as const
export type Plate = (typeof PLATES)[number]
/** The server keeps what somebody gave as names: "Chai,Coffee". */
export const platesOf = (things: string | null) => (things ?? '').split(',').flatMap((thing) => PLATES.find(({ name }) => name === thing) ?? [])
/** So many fit on each side of the bar. */
const ROOM = 5

export const sumOf = (plates: readonly Plate[]) => plates.reduce((sum, { rupees }) => sum + rupees, 0)
export const rupees = (sum: number) => `₹${sum.toLocaleString('en-IN')}`

/** Where each plate goes: always to the lighter side, as long as there is room. The heaviest hangs next to the grip. */
export function load(plates: readonly Plate[]) {
  const sides: [Plate[], Plate[]] = [[], []]
  for (const plate of plates) {
    const [left, right] = sides
    const lighter = right.length >= ROOM || (left.length < ROOM && sumOf(left) <= sumOf(right)) ? left : right
    lighter.push(plate)
  }
  return sides.map((side) => side.toSorted((a, b) => b.rupees - a.rupees)) as [Plate[], Plate[]]
}
export const isFull = (plates: readonly Plate[]) => plates.length >= 2 * ROOM

/**
 * Opens the app for payments on a phone. The same text is in the code to scan. The names of the fields come from the "UPI linking
 * specifications" of NPCI: payee address, payee name, note, currency, amount. Without an amount, people type it themselves.
 */
export const upiLink = (rupees = 0) =>
  `upi://pay?${new URLSearchParams({ pa: SUPPORT.upi, pn: SUPPORT.name, tn: 'Engineering Gym', cu: 'INR', ...(rupees > 0 && { am: rupees.toFixed(2) }) }).toString().replaceAll('+', '%20').replace('%40', '@')}`

type Reminded = Settings['support']
/** So many solved problems are a set, as in a gym. After a set, you rest, and that is a good moment to ask. */
const SET = 5
const setsOf = (solved: number) => Math.floor(solved / SET)

/** After every set, also if it took a week, and never while somebody wants it quiet. */
export const isTime = (solved: number, { solved: before, quiet = 0 }: Reminded = { solved: 0 }, now = Date.now()) => setsOf(solved) > setsOf(before) && now >= quiet
/** "Not today" is one day, and whoever has just helped gets a month. */
export const rest = (solved: number, days: 1 | 30, now = Date.now()): Reminded => ({ solved, quiet: startOfDay(now, days) })
