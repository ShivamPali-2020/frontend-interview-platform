import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 13,
  title: 'Did my payment go through?',
  setting: 'The payment succeeded. One dropped request told the customer it failed, so they paid again.',
  difficulty: 'Advanced',
  minutes: 45,
  concepts: ['retries', 'exponential backoff', 'cancellation'],
  exports: ['retry'],
  story: [
    'After paying, customers wait while your page checks the payment status. On a train or in a lift, one check often fails even though the payment is fine.',
    'The page gives up at the first failure and says "Something went wrong". Support now handles dozens of double payments a week.',
  ],
  problem: 'Some failures disappear if you wait a moment and ask again. Checking status is safe to repeat, so the page should be patient without hammering a struggling service.',
  api: `retry(operation, { retries, baseDelay })  // returns a promise
// operation(attempt) returns a promise; attempt starts at 1`,
  example: `await retry(() => checkPayment(id), { retries: 3, baseDelay: 200 })
// try, wait 200ms, try, wait 400ms, try, wait 800ms, try`,
  requirements: [
    'Calls `operation` immediately and resolves with its value as soon as one attempt succeeds.',
    'Passes the attempt number, starting at 1.',
    '`retries` is the number of extra attempts, so `retries: 0` means a single attempt.',
    'Waits `baseDelay` ms before the first retry and doubles the wait each time.',
    'When every attempt fails, rejects with the last error, without a final wait.',
    'If `operation` throws synchronously, treat it as a failed attempt.',
  ],
  constraints: ['No libraries.', 'Only one attempt may be running at a time.'],
  edgeCases: ['How many waits are there for `n` attempts?', 'Which error is most useful to the caller?'],
  twist: {
    story: 'The payment service goes down for a minute. When it returns, every waiting browser retries at the same instant and knocks it over again. Your logs also show pages retrying "invalid card" four times, and checks that continue after the customer has left.',
    requirements: [
      '`maxDelay` caps every wait. By default there is no cap.',
      'With `jitter: true`, each wait is a random length between 0 and the capped delay, using `Math.random()`. The default is `false`.',
      '`shouldRetry(error)` decides whether an error is worth another attempt. If it returns `false`, reject with that error immediately. By default every error is retried.',
      'Accept `signal`. If it aborts during a wait, reject immediately with `signal.reason` and make no more attempts.',
      'If the signal is already aborted, reject with its reason without calling `operation`. If it aborts while an attempt is running and that attempt fails, reject with the signal\'s reason.',
    ],
  },
  discovery: [
    'This is exponential backoff: each failure is evidence that the service needs more time, so you wait longer.',
    'Jitter fixes the thundering herd. Backoff alone keeps all clients in step, so they return as one crowd. Randomness spreads them out.',
    'The most senior part is `shouldRetry`. Retrying is a claim that the failure is temporary and that repeating the operation is safe.',
  ],
  tradeoffs: [
    'More retries hide more failures but make people wait longer. Choose a total time limit first, then the number of attempts.',
    'Full jitter spreads load best, but some retries happen almost at once. Equal jitter keeps half of the delay fixed.',
    'Retries at several layers multiply. Three layers with four attempts each can send 64 requests.',
    'A loop with `await` is easier to read and cancel than recursion or nested callbacks.',
  ],
  production: [
    'Retry network errors, 429 and most 5xx responses. Most other 4xx responses will not improve by repeating them.',
    'Obey the `Retry-After` header when the server sends one.',
    'Never retry a payment itself without an idempotency key, which lets the server recognise a repeat.',
    'Tell the customer what is happening: "Still checking your payment" prevents more double payments than any algorithm.',
  ],
  interview: [
    'Which requests are safe to retry, and how would you make an unsafe one safe?',
    'Explain the thundering herd and how jitter helps.',
    'When would you add a circuit breaker?',
    'How would you test backoff without slow tests?',
  ],
} satisfies ProblemBrief
