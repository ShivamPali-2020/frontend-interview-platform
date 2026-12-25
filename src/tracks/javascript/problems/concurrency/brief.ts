import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 12,
  title: 'Two hundred photos at once',
  setting: 'A host selects 200 photos, presses upload, and the whole app stops responding.',
  difficulty: 'Advanced',
  minutes: 45,
  concepts: ['concurrency', 'async control flow', 'AbortSignal'],
  exports: ['runPool'],
  story: [
    'Your rental platform lets hosts upload photos of their homes. Uploading them one at a time takes twenty minutes. So a teammate started them all together.',
    'Now memory jumps, uploads time out, and even saving the listing title has to wait behind 200 photos.',
  ],
  problem: 'One at a time wastes the connection. Everything at once overwhelms it. The app needs a steady number of uploads in progress.',
  api: `runPool(tasks, limit)  // returns a promise
// tasks: array of functions that each return a promise`,
  example: `const tasks = photos.map((photo) => () => upload(photo))
await runPool(tasks, 4)
// never more than 4 uploads at the same time`,
  requirements: [
    'Runs every task exactly once, starting them in input order.',
    'Never has more than `limit` tasks in progress.',
    'Starts the next task as soon as any task finishes. Do not wait for a whole batch.',
    'Resolves only when every task has finished. An empty list resolves right away.',
    'Assume for now that every task succeeds and `limit` is at least 1.',
  ],
  constraints: ['No libraries.', 'Do not check for progress with a timer.'],
  edgeCases: ['Why does the list hold functions and not promises?', 'What if `limit` is larger than the list?'],
  twist: {
    story: 'One corrupt photo rejects, and the host loses track of the other 199. The gallery also needs results in the order the photos were chosen. Then a host presses Cancel, and the app carries on uploading for another ten minutes.',
    requirements: [
      '`runPool` resolves with one result per task, in input order: `{ status: \'fulfilled\', value }` or `{ status: \'rejected\', reason }`.',
      'A failing task never stops the others. A task that throws synchronously counts as a failure.',
      'Accept `{ signal }` as a third argument, and pass `signal` to every task as its only argument.',
      'When the signal aborts, reject immediately with `signal.reason` and start no more tasks, even if running tasks ignore the signal.',
      'If the signal is already aborted, reject without starting anything.',
    ],
  },
  discovery: [
    'You built a worker pool. A few workers share one queue, and each takes the next task when it finishes its last. The limit is simply the number of workers.',
    'The tasks are functions because a promise describes work that has already begun. You cannot limit something that has started.',
    'Cancellation in JavaScript is cooperative. A signal asks work to stop; it cannot force it. That is why the pool stops waiting by itself.',
  ],
  tradeoffs: [
    'Batches with `Promise.all` are simpler, but one slow upload holds up its entire batch.',
    'A higher limit is not always faster. Browsers allow about six HTTP/1.1 connections per host, while HTTP/2 shares one connection.',
    'Collecting every result suits uploads. When each step depends on the others, failing early is better.',
    'A fixed list keeps this simple. If work arrives over time, you need a queue with an `add` method.',
  ],
  production: [
    'Report progress per file and let people retry only the failures.',
    'Remove abort listeners when the pool finishes, or a long-lived signal will keep memory alive.',
    'Reserve room for important requests, so saving the title never waits behind photos.',
  ],
  interview: [
    'How is concurrency different from parallelism in the browser?',
    'How would you pause and resume this pool?',
    'How would you design resumable uploads for very large files?',
    'What would make you choose a Web Worker here, and what would it not fix?',
  ],
} satisfies ProblemBrief
