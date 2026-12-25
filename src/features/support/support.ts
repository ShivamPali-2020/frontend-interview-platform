import type { Settings } from '@/lib/db'
import { startOfDay } from '@/lib/db'

/** Fill in one or both, and "Support me" appears in the footer. Everybody can see them. */
export const SUPPORT = {
  /** The address of your page, such as https://buymeacoffee.com/your-name */
  coffee: '',
  /** Your UPI ID, such as name@bank. The code to scan is made from it. */
  upi: '',
  name: 'Shivam Pali',
}
export const canSupport = !!(SUPPORT.coffee || SUPPORT.upi)

/** Opens the app for payments on a phone. The same text is in the code to scan. */
export const upiLink = `upi://pay?${new URLSearchParams({ pa: SUPPORT.upi, pn: SUPPORT.name, tn: 'Engineering Gym', cu: 'INR' }).toString().replaceAll('+', '%20')}`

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
