export const COLUMNS = ['To do', 'Doing', 'Done']

/** The order of the list is the order on the board. */
export type Card = { id: string; title: string; column: string }

export const cards: Card[] = [
  { id: 'c1', title: 'Fix the login', column: 'To do' },
  { id: 'c2', title: 'New pictures for the shop', column: 'To do' },
  { id: 'c3', title: 'Write to the bank', column: 'To do' },
  { id: 'c4', title: 'Search without results', column: 'Doing' },
  { id: 'c5', title: 'Dark colours', column: 'Doing' },
  { id: 'c6', title: 'Faster start page', column: 'Done' },
]
