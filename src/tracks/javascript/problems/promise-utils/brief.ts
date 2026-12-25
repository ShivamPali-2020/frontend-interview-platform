import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 3,
  title: 'The dashboard that showed nothing',
  setting: 'Six services power the seller dashboard. When one is slow or broken, sellers see a blank page.',
  difficulty: 'Intermediate',
  minutes: 45,
  concepts: ['promises', 'microtasks', 'error handling'],
  exports: ['all', 'race', 'allSettled', 'any'],
  story: [
    'Sellers open their dashboard each morning to see orders, payouts and stock. Each panel comes from a different service, and today they load one after another.',
    'You have been asked to load them together. The app also has to run inside an old in-store tablet browser, so your team is writing its own small promise helpers.',
  ],
  problem: 'The page needs clear answers to two questions: when is everything ready, and which response came first?',
  api: `all(promises)   // resolves with every value, or rejects with the first failure
race(promises)  // settles the same way as the first promise to settle`,
  example: `await all([fetchOrders(), fetchPayouts()])
// [orders, payouts], in input order

await race([fetchStock(), timeout(2000)])
// stock, or the timeout's rejection`,
  requirements: [
    '`all` resolves with values in input order, whatever order they finish in.',
    '`all` rejects as soon as one promise rejects, with that reason.',
    '`all([])` resolves with an empty array.',
    '`race` settles with the first result, whether that is a value or a rejection.',
    'Neither function changes the input array.',
  ],
  constraints: ['Do not use `Promise.all`, `race`, `allSettled` or `any`. You may use `new Promise`, `Promise.resolve` and `then`.'],
  edgeCases: ['How do you know the last promise has finished, if they finish out of order?', 'What if a legitimate value is `undefined`?'],
  twist: {
    story: 'The dashboard is fast, but a failed payouts panel still hides the healthy ones. Images are now served by three mirrors, and any one that works will do. Another team also started passing in cached plain values, and a `Set` of requests.',
    requirements: [
      'All four helpers accept any iterable, and items may be plain values or objects with a `then` method.',
      '`allSettled` never rejects. It resolves, in input order, with `{ status: \'fulfilled\', value }` or `{ status: \'rejected\', reason }`.',
      '`any` resolves with the first success. If everything fails, it rejects with an `AggregateError` whose `errors` are in input order.',
      '`any([])` rejects with an `AggregateError` that has no errors. `allSettled([])` resolves with an empty array.',
    ],
  },
  discovery: [
    'These helpers are small counters around promises. Every item writes its result into its own position, and the final one to finish resolves the outer promise.',
    'You did not need to stop later results after a rejection. A promise can settle only once, so later calls to `resolve` or `reject` have no effect.',
    '`Promise.resolve(item)` is the trick that makes values, promises and objects with `then` look the same.',
  ],
  tradeoffs: [
    '`all` suits data that is useless unless complete. `allSettled` suits independent panels. Choosing between them is really a product decision.',
    'Rejecting early does not cancel the other requests. They keep using bandwidth unless you abort them.',
    '`race` with a timeout stops you waiting, but the slow request still runs.',
    'Counting completions is necessary because checking `results.length` fails: assigning the last index first makes the array look full.',
  ],
  production: [
    'Give each panel its own loading and error state, so one failure stays small.',
    'Pair timeouts with `AbortController`, so abandoned work really stops.',
    'Starting hundreds of requests with `all` can overwhelm the browser or server. Limit concurrency; you will build that in a later mission.',
  ],
  interview: [
    'What happens to the other promises after `Promise.all` rejects?',
    'In what order do `setTimeout`, `then` and synchronous logs run, and why?',
    'How would you add a timeout that also cancels the request?',
    'When is awaiting inside a loop correct?',
  ],
} satisfies ProblemBrief
