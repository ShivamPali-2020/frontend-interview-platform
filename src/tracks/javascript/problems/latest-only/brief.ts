import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 4,
  title: 'Results for the wrong word',
  setting: 'The search box says "shoes". The page is showing shirts, and nobody can reproduce it on office wifi.',
  difficulty: 'Intermediate',
  minutes: 35,
  concepts: ['race conditions', 'closures', 'AbortController'],
  exports: ['takeLatest'],
  story: [
    'A shopper types "sh", then "shoes". Two searches go out. The first one happens to be slower, so it arrives last and quietly replaces the right results.',
    'Support has screenshots. Your team has a shrug, because on a fast connection it never happens.',
  ],
  problem: 'Responses do not have to arrive in the order they were requested. The page needs to know which answer still matters.',
  api: `takeLatest(fn)  // returns a function that calls fn and returns a promise`,
  example: `const search = takeLatest((text) => api.search(text))

const first = search('sh')
const second = search('shoes')
await first   // { status: 'stale' }
await second  // { status: 'done', value: [...] }`,
  requirements: [
    'Each call runs `fn` immediately with the same arguments.',
    'If no newer call has been made by the time it finishes, it resolves with `{ status: \'done\', value }`.',
    'If a newer call was made in the meantime, it resolves with `{ status: \'stale\' }`, whether `fn` succeeded or failed.',
    'If the newest call fails, it rejects with that error. A synchronous throw counts as a failure.',
    'Each function returned by `takeLatest` keeps its own order.',
  ],
  constraints: ['No libraries.', 'Do not delay calls. This is not debounce.'],
  edgeCases: ['What does "newest" mean once a call has already finished?', 'Why is a stale failure not worth showing?'],
  twist: {
    story: 'The page is right, but the network tab is not. Old searches keep downloading long after nobody wants them. On slow phones, callers also wait for a dead request before they can move on. And closing the search panel should stop everything.',
    requirements: [
      '`fn` receives an `AbortSignal` as an extra last argument.',
      'A newer call aborts the previous unfinished one before starting its own `fn`.',
      'A replaced call resolves as stale right away, even if its `fn` ignores the signal.',
      'Add `cancel()` to the returned function. It aborts the unfinished call, which resolves as stale. With nothing running it does nothing.',
      'The signal of a call that has finished is never aborted.',
    ],
  },
  discovery: [
    'This is a race condition, and it needs no threads. Two pieces of work were started in one order and finished in another.',
    'The fix is identity. Every call remembers who it is and checks whether it is still the current one before speaking.',
    'Ignoring an old answer keeps the page correct. Aborting it also saves bandwidth. They solve different problems, and correctness must not depend on the abort working.',
  ],
  tradeoffs: [
    'Returning a stale status forces callers to handle it. Throwing an `AbortError` matches `fetch`, but every caller then needs a `catch` that ignores it.',
    'Taking the latest suits search. For payments or saving, dropping an earlier call would lose work.',
    'Debounce lowers the chance of this bug but never removes it.',
  ],
  production: [
    'In React, abort in the effect cleanup. It is the same idea with the component as the owner.',
    'Aborting a request does not undo it on the server. Never rely on it for writes.',
    'Reproduce it on purpose: throttle the network, or delay the first response in a mock.',
  ],
  interview: [
    'How would you prove this bug exists before fixing it?',
    'Where does this race appear in a `useEffect` that fetches data?',
    'What does `AbortController` really stop, and what does it not?',
    'How would you keep showing old results while new ones load?',
  ],
} satisfies ProblemBrief
