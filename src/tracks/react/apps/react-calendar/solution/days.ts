// Everything is calculated in UTC, where every day has 24 hours. No time zone ever gets in.
const toDate = (day: string) => new Date(`${day}T00:00:00Z`)
const toDay = (date: Date) => date.toISOString().slice(0, 10)

export function addDays(day: string, count: number) {
  const date = toDate(day)
  date.setUTCDate(date.getUTCDate() + count)
  return toDay(date)
}

/** The same day in another month, or its last day if it is shorter. */
export function addMonths(day: string, count: number) {
  const date = toDate(day)
  const target = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + count, 1))
  const length = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate()
  target.setUTCDate(Math.min(date.getUTCDate(), length))
  return toDay(target)
}

/** Monday is 0. */
export const weekday = (day: string) => (toDate(day).getUTCDay() + 6) % 7

export const firstOf = (day: string) => `${day.slice(0, 7)}-01`

/** All days from the first one up to the last one, which does not belong to it. */
export function daysBetween(first: string, last: string) {
  const days: string[] = []
  for (let day = first; day < last; day = addDays(day, 1)) days.push(day)
  return days
}

/** The weeks of a month. Places without a day are empty. */
export function weeksOf(day: string) {
  const first = firstOf(day)
  const cells: (string | null)[] = [...Array<null>(weekday(first)).fill(null), ...daysBetween(first, addMonths(first, 1))]
  while (cells.length % 7) cells.push(null)
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7))
}
