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
  github: 'https://github.com/ShivamPali-2020/frontend-interview-platform',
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
/** So many fit on each side of the bar. */
const ROOM = 5

export const sumOf = (plates: readonly Plate[]) => plates.reduce((sum, { rupees }) => sum + rupees, 0)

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
const FIRST = 5
const LONGEST = 20

/** `solved` is how many problems you had solved when you last saw the reminder. */
export const begin = (solved: number): Reminded => ({ solved, distance: FIRST, at: 0 })
/** Only after some newly solved problems, and not twice on one day. */
export const isTime = (solved: number, { ended, distance, at, solved: before }: Reminded, now = Date.now()) =>
  !ended && solved - before >= distance && startOfDay(now) > startOfDay(at)
/** Every "Not now" doubles the distance. */
export const later = (solved: number, { distance }: Reminded, now = Date.now()): Reminded => ({ solved, distance: Math.min(LONGEST, distance * 2), at: now })
