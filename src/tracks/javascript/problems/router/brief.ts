import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 15,
  title: 'The product called "new"',
  setting: 'Sellers click "New product" and land on a page saying product "new" was not found.',
  difficulty: 'Advanced',
  minutes: 50,
  concepts: ['build your own route matching', 'URL encoding'],
  exports: ['createRouter'],
  story: [
    'Your seller app chooses a page with a long chain of `if` statements on the address. `/products/:id` is checked before `/products/new`, so "new" is treated as an id.',
    'Someone swaps the order and another page breaks. The address bar deserves better.',
  ],
  problem: 'Which page appears should depend on what fits the address best, not on which line of code comes first.',
  api: `createRouter(routes)  // routes: [{ name, path }]
// returns { match(url) }
// match returns { name, params, query }, or null`,
  example: `const router = createRouter([
  { name: 'product', path: '/products/:id' },
  { name: 'create', path: '/products/new' },
])
router.match('/products/42?tab=stock')
// { name: 'product', params: { id: '42' }, query: { tab: 'stock' } }
router.match('/products/new').name  // 'create'`,
  requirements: [
    'A segment such as `:id` matches exactly one segment, and its decoded value goes into `params`.',
    'Other segments must be equal, including upper and lower case.',
    'Comparing from left to right, a fixed segment beats a parameter, whatever order the routes are listed in.',
    'A slash at the end of the address makes no difference.',
    '`query` holds the decoded query values as strings, and is empty when there are none.',
    'When nothing matches, return `null`.',
  ],
  constraints: ['No libraries. `URLSearchParams` and `decodeURIComponent` are allowed.', 'Addresses are paths such as `/a/b?c=d`, without a domain.'],
  edgeCases: ['Should you decode before or after splitting on slashes?', 'What if the best looking start leads to a dead end?'],
  twist: {
    story: 'The help centre has pages at any depth, so a fixed number of segments is not enough. A shared link with a broken `%` crashes the app. And links are still built by gluing strings together, so a brand called "A/B & Co" produces an address that goes nowhere.',
    requirements: [
      'A final `*` matches one or more remaining segments. Their decoded text, joined with `/`, goes into `params[\'*\']`. It is the weakest match: fixed, then parameter, then `*`.',
      'Every route that fits is considered. A promising start must not hide another route that matches completely.',
      'An address whose path has invalid percent encoding returns `null` and does not throw.',
      'Anything after `#` is ignored. A query key that appears several times becomes an array.',
      'Add `build(name, params, query)`, which returns an address. `match` must read back the same params and query, for any text.',
      '`build` throws an error if the route is unknown or a parameter is missing. Without query values, there is no `?`.',
    ],
  },
  discovery: [
    'Matching is a ranking problem. Collect every route that fits, then compare them segment by segment.',
    'Splitting happens before decoding. An encoded slash is part of a value; a real slash is part of the structure.',
    'Building and reading an address are two halves of one agreement. Testing that they undo each other finds more bugs than any list of examples.',
  ],
  tradeoffs: [
    'Ranking frees people from thinking about order. First match wins is simpler to explain and easier to get wrong.',
    'Checking every route is fine for a few hundred. A tree of segments is faster for thousands but harder to change.',
    'Search and filters belong in the address, because people share and reload it. Half-typed text does not.',
  ],
  production: [
    'Handle clicks with a modifier key and links to other sites normally, or you break opening in a new tab.',
    'Move focus and update the title after navigation, so screen readers notice the new page.',
    'Load page code when a link is hovered or focused, and the change feels instant.',
    'Treat values from the address as untrusted input.',
  ],
  interview: [
    'What happens in the browser when a client-side link is clicked?',
    'How do you restore scroll position with the back button?',
    'What must the server do for client-side routes to survive a refresh?',
    'How would you type `params` from the path in TypeScript?',
  ],
} satisfies ProblemBrief
