/** Days are texts. They sort by themselves, and mean the same day everywhere on earth. */
export const TODAY = '2026-12-07'

/** Nights that are taken, by the day on which they begin. '2026-12-12' is the night from the 12th to the 13th. */
export const takenNights = ['2026-12-12', '2026-12-13', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-31', '2027-01-01']

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/** '2026-12-07' is "7 December 2026". */
export function nameOf(day: string) {
  const [year, month, date] = day.split('-').map(Number)
  return `${date} ${MONTHS[month! - 1]} ${year}`
}
