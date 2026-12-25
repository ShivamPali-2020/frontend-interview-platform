import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 16,
  title: 'Ten thousand tiny requests',
  setting: 'The analytics script sends one request per click. On launch day it uses more bandwidth than the product.',
  difficulty: 'Advanced',
  minutes: 45,
  concepts: ['batching', 'queues', 'failure handling'],
  exports: ['createTracker'],
  story: [
    'Marketing wants to know what people click, scroll and hover. The tracking script happily sends every event the moment it happens.',
    'Checkout requests now stand in line behind hover events, and the analytics bill has a new digit.',
  ],
  problem: 'Each event is tiny, but each request is not. Events should travel together, without arriving too late to be useful.',
  api: `createTracker({ send, maxBatch, maxWait })
// send(events) returns a promise
// returns { track(event) }`,
  example: `const { track } = createTracker({ send, maxBatch: 3, maxWait: 1000 })
track('a'); track('b'); track('c')  // send(['a', 'b', 'c']) right away
track('d')                          // send(['d']) one second later`,
  requirements: [
    'When `maxBatch` events are waiting, send them immediately, within the same `track` call.',
    'Otherwise, send what is waiting `maxWait` ms after the first event of the batch. Later events do not extend the wait.',
    'Every event is sent exactly once, in the order it was tracked.',
    'Never call `send` with an empty list.',
    'Assume for now that every send succeeds.',
  ],
  constraints: ['No libraries.', 'No timer may run while nothing is waiting.'],
  edgeCases: ['Why would restarting the wait for each event be dangerous?', 'What happens to the timer when a batch fills up early?'],
  twist: {
    story: 'The train enters a tunnel. Sends fail and events are lost. When the signal returns, two batches overtake each other and the funnel shows people paying before adding to the cart. One tab left open overnight queues a million events. And people keep closing the tab with events still waiting.',
    requirements: [
      'Only one `send` runs at a time. Events tracked meanwhile wait. When it finishes, a full batch is sent at once; fewer events wait for `maxWait`.',
      'If a send fails, by rejecting or throwing, its events return to the front of the queue. The next automatic attempt comes `maxWait` ms later, even if more events arrive.',
      'No batch is ever larger than `maxBatch`.',
      'At most `maxQueue` events wait, not counting a batch being sent. Beyond that, the oldest are dropped. The default is no limit.',
      '`flush()` sends everything now, batch by batch, without waiting. It resolves with `true` when nothing is left, or with `false` as soon as a send fails.',
    ],
  },
  discovery: [
    'Batching trades a little delay for a lot of efficiency. Two limits keep the trade fair: one on size, one on time.',
    'The twist turned a timer into a small state machine: waiting, sending or recovering. Most bugs here come from two of these being true at once.',
    'Sending one batch at a time is what makes order and retries simple.',
  ],
  tradeoffs: [
    'Dropping the oldest events keeps the newest story. Dropping the newest keeps the beginning. Either is better than crashing the page.',
    'Retrying can deliver an event twice if only the response was lost. Give each event an id so the server can ignore repeats.',
    'Storing the queue in IndexedDB survives a crash but costs writes on every click.',
  ],
  production: [
    'Flush when `visibilitychange` reports hidden, using `navigator.sendBeacon` or `fetch` with `keepalive`. `unload` is unreliable, especially on phones.',
    'Respect consent before the first event, not after.',
    'Tracking must never break the page. Catch its errors and keep it away from the critical path.',
  ],
  interview: [
    'How would you guarantee that an event is counted once?',
    'What changes if ten tabs are open?',
    'How would you sample events without skewing the numbers?',
    'How would you measure the cost of a third-party script?',
  ],
} satisfies ProblemBrief
