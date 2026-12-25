import type { AppBrief } from '@/kinds/apps'

export default {
  order: 18,
  title: 'Twenty thousand parcels',
  setting: 'In the morning, the list of parcels is fast. At noon, scrolling stutters, and at four o’clock the tab is out of memory.',
  difficulty: 'Advanced',
  minutes: 80,
  concepts: ['drawing only what one sees', 'loading at the end', 'keeping the place'],
  locked: ['App.tsx', 'api.ts', 'settings.ts'],
  story: [
    'In a parcel centre, a large screen shows everything that comes in. Somebody scrolls, the page loads the next hundred parcels, and hangs them below the others. By the evening, twenty thousand rows stand in the page. Eight of them can be seen.',
    'Every hour, somebody reloads the page, and looks for the place where they were.',
  ],
  problem: 'The list has to feel as long as it is, although only a few rows of it exist.',
  screen: [
    'A `list` with the name `Parcels`. It is `HEIGHT` pixels high, and it scrolls itself. Both numbers stand in `settings.ts`.',
    'In it, an element with `data-testid="all"`, whose `style` has a `height` for all loaded parcels together. Every parcel is `ROW` pixels high.',
    'Each parcel is a `listitem` with its id and city as text, `aria-posinset` (counted from 1), and a `top` in its `style` that says where it stands in the list.',
    'In each of them, a checkbox `Checked {id}`.',
    'Below the list: `Loading…` in an element with `role="status"`, or `That is all` after the last page. If loading fails: `Could not load parcels` with `role="alert"`, and a button `Try again`.',
  ],
  requirements: [
    '`loadParcels(cursor)` from `api.ts` gives a page of parcels, and with `next` the cursor for the following one. The first page is loaded without a cursor.',
    'The rows that one can see are in the page, and at most five more above and five more below.',
    'As soon as fewer than ten loaded parcels are left below the last one that can be seen, the next page is loaded. Never two at the same time, and nothing after the last page.',
    'If loading fails, nothing is loaded by itself any more. `Try again` loads the same page.',
    'A tick at a parcel is still there after scrolling away and back.',
  ],
  constraints: ['Only React. No library for long lists.', '`App.tsx`, `api.ts` and `settings.ts` cannot be changed.', 'Leave `onArrival` and `onOpen` alone for now. The twist needs them.'],
  edgeCases: ['How do you find out which rows can be seen, without measuring a single one?', 'Where does the tick live, if its row does not exist any more?'],
  twist: {
    story: 'Now the page runs all day long, also in the evening, when most parcels come in. Whoever reads a line at that moment suddenly reads another one, because everything slides down. And whoever opens a parcel starts at the top again afterwards.',
    requirements: [
      '`onArrival(listener)` from `api.ts` tells about each new parcel, and gives back a function that ends it. New parcels stand at the very top of the list.',
      'Whoever is at the top (less than one row away) sees them at once. For everybody else, the rows stay where they are on the screen: the list scrolls along by itself.',
      'Then a button such as `1 new parcel` or `3 new parcels` stands above the list. A click leads to the top, and the button disappears. It also disappears when somebody scrolls to the top without it.',
      'A button `Open {id}` in each row calls `onOpen(id)`. `App.tsx` then shows the parcel instead of the list, and `Back` brings the list back: with everything that was loaded and ticked, at the same place, and without loading anything again.',
    ],
  },
  discovery: [
    'If all rows are equally high, a division tells which ones can be seen. Nothing has to be measured.',
    'A row is only a window onto the data. What has to outlive it, such as a tick, lives above.',
    'When something is added at the top, the list has to scroll by the same height before anybody sees it. That is a job for `useLayoutEffect`.',
  ],
  tradeoffs: [
    '`content-visibility: auto` lets the browser skip rows that nobody sees, with one line of CSS. The rows still exist, and React still has to make them.',
    'Rows of different heights make everything harder: you have to guess, measure and correct. A library is worth its size there.',
    'What does not exist in the page cannot be found with the search of the browser. A list like this needs a search of its own.',
  ],
  production: [
    'Pages with numbers can be shared and bookmarked. For work, they are often better than a list without an end.',
    'A list that runs all day must also forget parcels at some point.',
    'The keyboard has to reach the end of the list as well. And who wants to get to the footer needs a way that does not load more.',
  ],
  interview: [
    'How would you prove that the list is really faster now?',
    'What do screen readers know about rows that do not exist? What do `aria-posinset` and `aria-setsize` do?',
    'How would you support rows of different heights?',
    'Why a cursor, and not page 1, 2, 3?',
  ],
} satisfies AppBrief
