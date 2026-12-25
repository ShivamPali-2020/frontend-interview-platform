import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 11,
  title: 'Flash sale, stale price',
  setting: 'Five components ask for the same product. During a flash sale, that takes the pricing service down.',
  difficulty: 'Advanced',
  minutes: 45,
  concepts: ['memoization', 'expiry', 'promises'],
  exports: ['createCache'],
  story: [
    'A product page has a header, a price box, a stock label, a delivery estimate and a sticky cart button. Each one fetches the same product separately.',
    'Someone added a simple object cache last month. Then a flash sale started, and shoppers saw the old price until they reloaded the page.',
  ],
  problem: 'Without a cache, the page repeats the same work. With one that never expires, it shows information that is no longer true.',
  api: `createCache(fetcher, { ttl })  // ttl in milliseconds
// returns { get(key) }, where get returns a promise`,
  example: `const products = createCache((id) => api.product(id), { ttl: 5000 })

await products.get(42) // calls the API
await products.get(42) // answered from the cache
// more than 5 seconds later
await products.get(42) // calls the API again`,
  requirements: [
    '`get(key)` calls `fetcher(key)` when there is no fresh value, and resolves with the result.',
    'A value stays fresh for `ttl` ms, counted from when it arrived, not from when it was requested.',
    'After that, the next `get` fetches again.',
    'Keys are compared by identity, so `1` and `\'1\'` are different entries.',
    'Any resolved value can be cached, including `undefined`, `null`, `0` and `false`.',
  ],
  constraints: ['No libraries.', 'Do not start a timer for each entry.'],
  edgeCases: ['How do you tell "nothing cached" from "cached `undefined`"?', 'Does reading an entry extend its life?'],
  twist: {
    story: 'All five components mount in the same moment, so all five miss the cache and the service still receives five requests. When it fails once, the error is remembered and the page stays broken. And after a seller edits a price, an old response that was already on its way puts the previous price back.',
    requirements: [
      'Calls to `get` for the same key while a fetch is running share that one fetch and its result.',
      'Failures are never cached. Everyone sharing the failed fetch receives the error, and the next `get` tries again.',
      'If `fetcher` throws synchronously, `get` returns a rejected promise instead of throwing.',
      'Add `invalidate(key)`. The next `get` starts a new fetch, even if an older one is still running.',
      'A fetch that began before `invalidate` still answers its own callers, but must never change what the cache holds afterwards.',
    ],
  },
  discovery: [
    'The first half is memoization with an expiry date. The second half is request deduplication: caching the promise as well as the value.',
    'The hard part is ownership. When an old fetch finishes, it must ask "am I still the current entry?" before it writes or removes anything. Comparing the entry object answers that without counters or flags.',
    'This is a race condition in single-threaded code. JavaScript runs one thing at a time, but the world changes between `await`s.',
  ],
  tradeoffs: [
    'A short expiry keeps data fresh but reduces the benefit. The right number depends on how harmful a stale value is, and a price is worse than a product description.',
    'Checking expiry on read needs no timers, but entries that are never read again stay in memory. Add a size limit, for example least recently used.',
    'Stale-while-revalidate returns the old value at once and refreshes behind it. It feels faster but briefly shows old data.',
    'Object keys compare by identity. Turning them into strings solves that but costs time and depends on key order.',
  ],
  production: [
    'TanStack Query and SWR provide this plus retries, focus refetching and cleanup. Know the principles, then use the library.',
    'Set HTTP `Cache-Control` first. The browser may already solve your problem.',
    'Clear cached user data at logout. A shared cache can leak one person\'s data to the next.',
  ],
  interview: [
    'How is request deduplication different from caching?',
    'Where can a response be cached between the database and the screen?',
    'How would you limit this cache to 100 entries?',
    'A user edits a record and briefly sees the old one. Walk me through how you would investigate.',
  ],
} satisfies ProblemBrief
