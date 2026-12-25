export const COLUMNS = ['A', 'B', 'C', 'D']
export const ROWS = 8

/** What was typed into the cells. All others are empty. */
export const start: Record<string, string> = {
  A1: 'Bus', B1: '18000',
  A2: 'Museum, each', B2: '120',
  A3: 'Children', B3: '42',
  A4: 'Everything', B4: '=B1+B2*B3',
  A5: 'Each child', B5: '=B4/B3',
  A6: 'With lunch', B6: '=B5+C6', C6: '95.5',
}
