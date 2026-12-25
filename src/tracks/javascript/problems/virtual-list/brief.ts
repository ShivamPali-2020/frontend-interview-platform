import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 19,
  title: 'Fifty thousand orders',
  setting: 'The warehouse opens the orders page. Fifty thousand rows load, and the scroll bar turns to stone.',
  difficulty: 'Advanced',
  minutes: 55,
  concepts: ['virtualization', 'binary search', 'prefix sums'],
  exports: ['createVirtualizer'],
  story: [
    'The orders table renders every row it has. A person can see about twenty of them.',
    'The team tried pagination. Warehouse staff hated it, because they scan the list by scrolling fast.',
  ],
  problem: 'The browser is drawing 49,980 rows nobody can see. It needs to be told exactly which ones matter right now.',
  api: `createVirtualizer({ count, rowHeight, overscan })
// returns { getWindow(scrollTop, viewportHeight) }
// getWindow returns { start, end, offset, totalHeight }
// render rows start to end - 1, moved down by offset`,
  example: `const list = createVirtualizer({ count: 1000, rowHeight: 20 })
list.getWindow(50, 100)
// { start: 2, end: 8, offset: 40, totalHeight: 20000 }
// rows 2 to 7 are at least partly visible`,
  requirements: [
    '`start` is the first row at least partly visible. `end` is one past the last.',
    'A row that only touches the edge of the viewport is not visible.',
    '`offset` is the distance from the top of the list to the top of row `start`.',
    '`overscan` adds that many extra rows on both sides, within the list. The default is 0.',
    '`scrollTop` can be negative or too large, for example during bounce scrolling. Treat it as the nearest valid position.',
    'An empty list gives zero for all four values.',
  ],
  constraints: ['No libraries and no DOM. This is only the calculation.', 'Do not loop over all rows.'],
  edgeCases: ['What if the list is shorter than the viewport?', 'Why does `offset` include the overscan rows?'],
  twist: {
    story: 'Some orders have long notes, so rows have different heights. They are known only after a row has been drawn. The list now jumps while scrolling, and recalculating every position after each measurement brings the freeze back.',
    requirements: [
      'Add `measure(index, height)`, which records the real height of a row. Unmeasured rows count as `rowHeight`. Measuring again replaces the old value.',
      '`getWindow` uses the real heights for every value it returns. Heights are positive.',
      'Add `offsetOf(index)`, the distance from the top of the list to the top of that row.',
      'With 100,000 rows, 20,000 rounds of `measure` followed by `getWindow` finish within 800 ms. Recalculating every position each time is too slow.',
    ],
  },
  discovery: [
    'You built virtualization. A tall empty box keeps the scroll bar honest, and a small window of real rows moves inside it.',
    'With equal rows, position is plain division. With different rows it becomes "find the first running total beyond this point".',
    'A Fenwick tree stores partial sums, so changing one height and finding a position both take about seventeen steps for 100,000 rows. Fixed-size blocks with their own totals are a simpler option that is often fast enough.',
  ],
  tradeoffs: [
    'Overscan hides blank flashes during fast scrolling, but every extra row costs rendering time.',
    'Estimated heights make the scroll bar shift as rows are measured. A better estimate helps more than a better algorithm.',
    'CSS `content-visibility: auto` is far less code and may be enough for a few thousand rows.',
    'Pagination is simpler, easier to link to, and better when people search rather than scan.',
  ],
  production: [
    'Rows that are not rendered cannot be found with the search of the browser. Provide your own.',
    'Set `aria-rowcount` and `aria-rowindex`, and never remove the row that has keyboard focus.',
    'When a row above the viewport changes height, adjust the scroll position by the difference, or the content jumps.',
    'Measure with `ResizeObserver`, not by reading layout during scrolling.',
  ],
  interview: [
    'When would you refuse to virtualize a list?',
    'How do you keep the view still when new items arrive at the top?',
    'What makes a scroll handler slow?',
    'How would you virtualize columns as well?',
  ],
} satisfies ProblemBrief
