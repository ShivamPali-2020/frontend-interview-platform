import type { AppBrief } from '@/kinds/apps'

export default {
  order: 5,
  title: 'The invoice on page six',
  setting: 'An accountant closes the month in your app. They export everything to a spreadsheet first, because your table cannot sort.',
  difficulty: 'Intermediate',
  minutes: 50,
  concepts: ['derived data', 'sorting and pages', 'table semantics'],
  locked: ['data.ts'],
  story: [
    'Your invoicing app shows all 57 invoices in one long list. Finding the largest unpaid one means scrolling and remembering.',
    'The accountant has a deadline on Friday and a very polite list of wishes. The first one: "Could it do what my spreadsheet does?"',
  ],
  problem: 'Sorting, pages and data all change on their own. Wherever they meet, a row can get lost.',
  screen: [
    'A `table` with the column headers `Invoice`, `Customer`, `Amount` and `Status`. Each header contains a button with that name.',
    'One row per invoice. The invoice id is a row header (`<th scope="row">`), the rest are normal cells.',
    'Buttons `Previous` and `Next`, and the text `Page 1 of 6`.',
  ],
  requirements: [
    'Ten invoices per page. `Previous` is disabled on the first page and `Next` on the last.',
    'Pressing a header sorts by that column, ascending first. Pressing it again switches the direction. Until then, the data keeps its own order.',
    'Amounts sort as numbers. Text sorts alphabetically, ignoring upper and lower case.',
    'Rows with equal values keep the order of the data, in both directions.',
    'The sorted column header has `aria-sort="ascending"` or `"descending"`. The others have `none` or no `aria-sort`.',
    'Sorting applies to all invoices, not only to this page, and returns to page 1.',
  ],
  constraints: ['Only React. No table library.', 'Do not change the array in `data.ts`.'],
  edgeCases: ['Is a descending list the same as a reversed ascending one?', 'Which values are state, and which can be calculated from them?'],
  twist: {
    story: 'Friday. The accountant now wants to tick invoices across several pages and mark them all as paid. On the last page of the open invoices, they mark everything, and the table shows "Page 3 of 2" with no rows.',
    requirements: [
      'Invoices can be selected one by one. `Select page` selects every row on this page, or clears them if all are selected. It is `indeterminate` if only some of them are, and unchecked on an empty page.',
      'The selection survives sorting and changing pages, and `{n} selected` counts all of it.',
      '`Mark as paid` sets every selected invoice to `Paid` and clears the selection. It is disabled while nothing is selected.',
      'The `Status` dropdown filters the rows. Changing it returns to page 1 and clears the selection, so nobody changes rows they cannot see.',
      'If rows disappear and the current page no longer exists, show the last page that does. There is always at least `Page 1 of 1`.',
      'The checks look for checkboxes `Select {id}` and `Select page`, the text `{n} selected`, a button `Mark as paid`, and a dropdown `Status` with `All`, `Open`, `Overdue` and `Paid`.',
    ],
  },
  discovery: [
    'The visible rows are a pipeline: filter, sort, cut out a page. Each step is a calculation, and only the choices behind them are state.',
    'Selected ids survive everything. Selected positions or copies of rows go out of date.',
    'The page a person asked for and the page that exists can differ. Limiting it while rendering is safer than an effect that repairs it afterwards.',
  ],
  tradeoffs: [
    'Sorting in the browser needs all rows. With 50,000 invoices, sorting, filtering and pages belong on the server.',
    'Pages are predictable and easy to link to. Endless scrolling is comfortable, but hard to return to.',
    'Clearing the selection when filtering is safe. Keeping it is powerful, and needs a clear warning about hidden rows.',
  ],
  production: [
    'With data on the server, "select all" needs its own request: "everything matching this filter", not a list of ids.',
    'Create one `Intl.Collator` and reuse it. It sorts names correctly in every language, and quickly.',
    'Keep the sort, filter and page in the address.',
  ],
  interview: [
    'How would you render 10,000 rows without pages?',
    'What does a stable sort guarantee?',
    'When is `useMemo` worth it here?',
    'How would the design change if the server did the sorting?',
  ],
} satisfies AppBrief
