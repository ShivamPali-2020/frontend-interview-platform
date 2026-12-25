import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 31,
  title: 'The page that asked twelve times',
  setting: 'Twelve components show your profile picture. Twelve requests go out, twelve spinners turn, and two of the answers disagree.',
  difficulty: 'Advanced',
  minutes: 70,
  concepts: ['build your own React Query', 'stale while revalidate', 'invalidation'],
  exports: ['createQueryClient'],
  story: [
    'Each component of your project tool loads its own data in an effect. It is easy to understand, and the network tab looks like a waterfall.',
    'A senior colleague looks over your shoulder and says: "You are treating the server as your state. It is somebody else\'s state. You only have a copy, and it is already getting old."',
  ],
  problem: 'Many places need the same copy, at the same time, without waiting for what is already known, and without trusting it for too long.',
  api: `createQueryClient()  // returns { watch }
// watch({ key, load, staleTime }, onChange) starts watching a query:
//   key        an array, such as ['todos', { page: 1 }]
//   load()     returns a promise for the data
//   staleTime  how many milliseconds data counts as fresh, 0 by default
// returns { result, stop() }
//
// result: { status, data, error, isFetching }
// status: 'pending' (no data yet), 'success' or 'error'`,
  example: `const client = createQueryClient()
const user = client.watch({ key: ['user', 1], load: () => api.user(1) }, draw)
user.result  // { status: 'pending', data: undefined, error: undefined, isFetching: true }
// later: draw({ status: 'success', data: {...}, error: undefined, isFetching: false })

// Somewhere else, a minute later: old data now, new data soon
client.watch({ key: ['user', 1], load: () => api.user(1) }, drawAvatar).result
// { status: 'success', data: {...}, error: undefined, isFetching: true }`,
  requirements: [
    '`watch` calls `load` immediately, unless a load for the same key is running already. All watchers of a key share one result.',
    'Keys are equal if their contents are. The order of properties in an object does not matter.',
    '`onChange(result)` is called for each change after `watch` has returned. Until something changes, `result` stays the same object.',
    'If data is known, a new watcher sees it at once. If it is at least `staleTime` old, it is loaded again in the background, with `isFetching` set to `true`.',
    'Data that is still fresh is not loaded again.',
    'If loading fails, `status` is `error` and `error` holds the reason. Data from before stays. The next watcher tries again, and a success clears the error.',
    'After `stop()`, that watcher\'s `onChange` is not called any more.',
  ],
  constraints: ['No libraries.', 'Keys and data contain only what JSON can express.'],
  edgeCases: ['What is the difference between "no data" and "loading"?', 'Who decides whether data is fresh: the data, or whoever looks at it?'],
  twist: {
    story: 'Reading is solved, and now people write. Someone renames a project, and the old name stays in three lists. An optimistic update appears, and is overwritten by an answer that was already on its way. After a day, the tab has used a gigabyte of memory.',
    requirements: [
      'Add `invalidate(start)`. It affects every key that begins with these parts, so `[\'todos\']` includes `[\'todos\', 1]`. Their data counts as old: watched ones load again immediately, others when they are next watched.',
      'If such a query is loading at that moment, that load is outdated. It is aborted, its answer is ignored, and a new one starts.',
      'Add `getData(key)` and `setData(key, next)`, where `next` is a value or a function of the old data. All watchers are told, the data counts as loaded just now, and a running load is aborted and ignored.',
      '`load` receives `{ signal }`. When the last watcher stops during a load, the signal is aborted, the answer is ignored, and `isFetching` ends.',
      '`createQueryClient({ keepTime })` sets how many milliseconds data without watchers is kept. After that it is forgotten. A new watcher in time keeps it. The default is five minutes.',
      'If newly loaded data has the same content as before, `data` remains the same object.',
    ],
  },
  discovery: [
    'Two questions that look alike are independent: "Do I have data?" and "Am I loading?" Separating them is what allows showing the old while fetching the new.',
    'The cache holds queries, and components only watch them. That is why twelve avatars need one request, and why the data outlives each of them.',
    'After writing, you do not need to know which screens are affected. You say what is outdated, and whoever is watching takes care of itself.',
  ],
  tradeoffs: [
    'A long `staleTime` saves requests and shows older data. The right number depends on the data, not on the app.',
    'Invalidating asks the server again and is always right. Writing the answer into the cache is faster, and repeats server logic in the browser.',
    'Normalised caches, as in Apollo, store each entity once. Updates then appear everywhere, for a good deal more complexity.',
  ],
  production: [
    'In React, connect a watcher with `useSyncExternalStore`. It needs a `result` that stays the same object between changes.',
    'TanStack Query also refetches when the window regains focus or the network returns, and retries failures.',
    'Create one client per request when rendering on a server, or people will see each other\'s data.',
    'Clear the cache when somebody logs out.',
  ],
  interview: [
    'How does server state differ from client state?',
    'What do `staleTime` and `gcTime` mean?',
    'How do you update a list after creating an item?',
    'Why not keep all of this in Redux?',
    'How would you build infinite scrolling on top of this?',
  ],
} satisfies ProblemBrief
