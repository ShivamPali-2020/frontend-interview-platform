import type { Row } from './data'

export type Seat = { id: string; row: Row; place: number; number: number }

/** All seats of a row. `place` counts aisles, `number` does not. */
export function seatsOf(row: Row): Seat[] {
  let number = 0
  return [...row.seats].flatMap((sign, place) => (sign === '_' ? [] : [{ id: `${row.name}-${place}`, row, place, number: ++number }]))
}

const isAlone = (signs: string, place: number) => signs[place] === '.' && signs[place - 1] !== '.' && signs[place + 1] !== '.'

/** Seats that would stay alone because of this choice. */
export function lonelyIn(row: Row, isChosen: (id: string) => boolean) {
  // A chosen seat is as good as taken.
  const signs = [...row.seats].map((sign, place) => (isChosen(`${row.name}-${place}`) ? 'x' : sign)).join('')
  return seatsOf(row).filter(({ place }) => isAlone(signs, place) && !isAlone(row.seats, place))
}

/** The best seats next to each other, or nothing. */
export function findTogether(rows: Row[], count: number): string[] | null {
  for (const row of rows.toSorted((a, b) => b.view - a.view)) {
    const middle = (row.seats.length - count) / 2
    const starts = Array.from({ length: row.seats.length - count + 1 }, (_, start) => start)
      .toSorted((a, b) => Math.abs(a - middle) - Math.abs(b - middle) || a - b)
    for (const start of starts) {
      const ids = Array.from({ length: count }, (_, i) => `${row.name}-${start + i}`)
      if (row.seats.slice(start, start + count) !== '.'.repeat(count)) continue
      if (!lonelyIn(row, (id) => ids.includes(id)).length) return ids
    }
  }
  return null
}
