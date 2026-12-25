import type { AppBrief } from '@/kinds/apps'

export default {
  order: 2,
  title: 'The list that lied',
  setting: 'Sort the shop by price, press Save on the mug, and the lamp turns red. Clear the search, and half the shop is gone.',
  difficulty: 'Refresher',
  minutes: 40,
  concepts: ['derived state', 'keys', 'immutability'],
  locked: ['data.ts'],
  story: [
    'You inherit a product page that "mostly works". Every fix so far has added another `useEffect`, and every effect has added a new bug.',
    'Support has a collection of screenshots: wrong hearts, missing products, a sort order that cannot be undone. The code is in front of you.',
  ],
  problem: 'The page keeps several copies of the same truth, and they no longer agree. Repair it, or rewrite it. That decision is yours.',
  screen: [
    'A field labelled `Search`, and dropdowns labelled `Category` and `Sort by`.',
    '`Category` offers `All` first, then each category in the data, alphabetically. `Sort by` offers `Featured`, `Price: low to high` and `Price: high to low`.',
    'One list item per product. Each has a button named `Save {name}` with `aria-pressed`.',
    'The number of results as `{n} products`, or `1 product`.',
    'With no results: `No products match` and a button `Clear filters`.',
  ],
  requirements: [
    'Search looks for the text anywhere in the name, ignoring upper and lower case and spaces around it.',
    'Search, category and sorting work together, in any order of use.',
    '`Featured` always shows the original order of the data. The data itself is never changed.',
    'A saved product stays saved, and only that one, whatever is filtered or sorted.',
    '`Clear filters` empties the search and sets the category to `All`.',
  ],
  constraints: ['Only React.', 'Try to finish without a single `useEffect`.'],
  edgeCases: ['Which values does a person really choose, and which follow from them?', 'What does `sort` do to the array it is called on?'],
  twist: {
    story: 'People love the filters and want to send each other links: "Look, all lamps under this price." The link always opens the full shop. Reloading the page loses everything as well.',
    requirements: [
      'The address holds the filters as `q`, `category` and `sort`, where sort is `price-asc` or `price-desc`. Defaults are left out. Update it with `history.replaceState`.',
      'The page opens with the filters from its address. Unknown categories and sort values are ignored.',
      'With `Only saved` checked, only saved products are shown, combined with the other filters. `Clear filters` unchecks it.',
      'Parts of the address that are not yours, such as `?ref=mail`, stay as they are.',
      'The checks look for a checkbox `Only saved`.',
    ],
  },
  discovery: [
    'The page needs only the choices a person made: text, category, sorting and saved products. Everything else is calculated while rendering.',
    'Copying props or data into state and keeping it fresh with effects creates two truths. Sooner or later they disagree.',
    'A key tells React which item is which. With the index as a key, state belongs to a position instead of a product.',
  ],
  tradeoffs: [
    'Calculating on every render is fine for hundreds of items. Measure before adding `useMemo`; the React Compiler may already do it.',
    '`replaceState` keeps the back button useful. `pushState` makes every keystroke a step back.',
    'Filtering in the browser is instant but needs all the data. With thousands of products, let the server do it.',
  ],
  production: [
    '`useDeferredValue` keeps typing smooth when the list is expensive to draw.',
    'Announce the number of results in a live region, because the change may be out of sight.',
    'Router libraries have hooks for query values. Treat what they return as untrusted input.',
  ],
  interview: [
    'When is an effect the wrong tool?',
    'What exactly goes wrong with index keys? When are they fine?',
    'Where would you keep these filters in a larger app?',
    'How does React decide whether to keep or reset the state of a component?',
  ],
} satisfies AppBrief
