/** `seats`: `.` is free, `x` is taken, `_` is an aisle without a number. `view` says how good the row is. */
export type Row = { name: string; price: number; view: number; seats: string }

export const rows: Row[] = [
  { name: 'A', price: 400, view: 2, seats: '..x_.......' },
  { name: 'B', price: 400, view: 4, seats: '..._..xx...' },
  { name: 'C', price: 900, view: 8, seats: 'xx._.......' },
  { name: 'D', price: 900, view: 10, seats: '..._xxx..x.' },
  { name: 'E', price: 900, view: 9, seats: 'x.._..xx..x' },
  { name: 'F', price: 600, view: 6, seats: '..._.......' },
]

/** Nobody may buy more seats than this. */
export const MOST = 6

/** What stands on a seat. */
export const labelOf = (row: string, number: number) => `${row}${number}`
