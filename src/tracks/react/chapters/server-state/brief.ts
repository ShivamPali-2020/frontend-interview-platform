import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 6,
  order: 2,
  title: 'Everyone sees a different number',
  setting: 'The header says 12 portions are left. The menu says 11. Both are certain.',
  minutes: 16,
  concepts: ['Server state', 'Query caches', 'Stale while revalidate', 'Invalidation'],
  story: [
    'The number of portions left is shown in two places: in the header and in the menu. Each loads it with the good hook from chapter [[custom-hooks]].',
    'A customer orders. The menu updates its number, because the button is there. The header does not know about it. On the profile page there is a third one, and it is from ten o\'clock.',
    'In the server log you see something else: the same request, sent three times, in the same second, by the same page.',
  ],
  observe: [
    'Read the console right after the start. Count the requests.',
    'Press "Order" and compare the two numbers.',
    'Press "Go to profile" and back. The menu loads again from nothing.',
  ],
  predict: {
    question: 'The number of portions is in two `useState` hooks. Who really owns this number?',
    options: ['The component that loaded it first.', 'The server. Everything in the browser is a copy that gets old.', 'The closest common parent.'],
    answer: 1,
    why: 'Other customers order too. The number changes without your app doing anything. So the question is no longer "where do I store it", but "how old may my copy be, and when do I ask again".',
  },
  discovery: [
    'Data from a server is different from an open dialog. You do not own it, it is shared, it can change behind your back, and it arrives late or not at all. That is why it needs its own tool.',
    'The tool is a cache outside the components, with a key for each question. Components do not load data. They say which question interests them.',
    { code: `const stock = useQuery('stock', fetchStock)` },
    'If two components ask the same question, one request is sent. Both read the same entry, so they can never disagree.',
    'How old may a copy be? Think of milk. There is a date on it. Before the date you use it without thinking. After it, you still smell it first and do not throw it away at once. Query libraries do the same: they show the old value at once and ask again in the background. This is called stale while revalidate.',
    'And after a change of your own? You know best that the copy is wrong. So you say: this key is out of date. That is invalidation, and all readers get the new value.',
    { code: `async function order() {\n  await placeOrder()\n  await refresh('stock')     // TanStack Query: invalidateQueries({ queryKey: ['stock'] })\n}` },
  ],
  visual: {
    kind: 'steps',
    lanes: ['Header', 'Menu', 'Cache', 'Server'],
    frames: [
      { note: 'Each component has its own copy. The server gets the question twice.', at: [['12 (copy one)'], ['12 (copy two)'], [], ['really 12', '!2 requests']] },
      { note: 'An order. One copy is updated by hand, the other is forgotten.', at: [['!12 (copy one)'], ['11 (copy two)'], [], ['really 11']] },
      { note: 'With a cache, both ask for the key "stock". One request, one answer.', at: [['reads stock (a)'], ['reads stock (b)'], ['stock: 12'], ['+1 request']] },
      { note: 'After an order, the entry is marked as old. The old number stays visible for a moment while the new one is on its way.', at: [['reads stock (a)'], ['reads stock (b)'], ['!stock: 12, old'], ['really 11', 'asked again']] },
      { note: 'The answer arrives, and all readers follow together.', at: [['+reads stock (a)'], ['+reads stock (b)'], ['+stock: 11'], ['really 11']] },
    ],
  },
  challenge: 'Header and menu must always show the same number, and the start may send only one request. Write a small shared cache, or lift the state up. Think about what lifting would mean with twenty pages.',
  fix: [
    'The file `query.ts` is a cache of twenty lines: a map with answers, a map with running requests, and a list of listeners. `useQuery` connects it to React with `useSyncExternalStore`, which you know from chapter [[state-tools]].',
    'It is a model to understand the idea. TanStack Query, SWR and RTK Query add what is missing: expiry times, retries, removal of old entries, pages, loading again when the window gets the focus. In a product, use one of them.',
  ],
  twist: {
    story: 'The order takes one second on a bad network. Zoya wants the number to go down at once. You reduce it in the cache before the server has answered. Then the order fails, because the last portion has just been sold. What must your code do?',
    answer: [
      'This is an optimistic update. It needs a way back: keep the old value, change the cache, and put the old value back if the request fails. In the end, ask the server again in any case.',
      'Stop running requests for the same key first. Otherwise an old answer overwrites your optimistic value.',
      'Use it when failure is rare and harmless, such as a like. For the last portion or a payment, honesty is better: "We are reserving your lunch…"',
    ],
  },
  practices: {
    do: [
      'Use a query library for server data, and keep it out of your global store.',
      'Put everything that changes the answer into the key: `[\'dishes\', city, page]`.',
      'Decide for each kind of data how old it may be. A menu: minutes. Stock: seconds.',
    ],
    avoid: [
      'Copying a query result into `useState`. The copy does not get updates.',
      'Correcting ten caches by hand after a change. Invalidate, and let the server tell the truth.',
      'One key for different questions.',
    ],
  },
  review: [
    'With a server that renders pages, much of this moves there. The question of age and invalidation stays the same, only the cache is in another place.',
    'Loading again when the window gets the focus surprises people, and forms can lose input. Know the default settings of your library.',
    'For data that must be live, such as an order status, a WebSocket or server-sent events can write directly into the cache. Chapter [[live-data]] shows how.',
  ],
  questions: [
    { level: 'Core', q: 'What is the difference between client state and server state?', a: 'Client state belongs to the app and changes only through it: open menus, drafts. Server state is a copy of data that others can change. It needs loading, caching, expiry and refreshing. So I use a query cache for it, not `useState` or a global store.' },
    { level: 'Core', q: 'What does stale while revalidate mean?', a: 'Show the cached value at once, even if it is old, and request a new one in the background. When it arrives, the screen updates. The page feels fast and is correct a moment later.' },
    { level: 'Senior', q: 'How do you design query keys and invalidation in a large app?', a: 'Keys are arrays from general to specific, such as `[\'orders\', \'list\', filters]`, created by one factory per feature. After a change I invalidate the prefix that can be affected. If the server returns the changed entity, I write it directly into the cache and invalidate the lists.' },
    { level: 'Senior', q: 'Walk me through an optimistic update and its failure cases.', a: 'Cancel running queries for the key, save the old value, write the expected one, send the request. On error restore the old value and tell the user. At the end invalidate. With several changes in a row, an old rollback must not remove a newer change, so I apply pending changes on top of the server value.' },
    { level: 'Senior', q: 'Do you still need Redux if you use TanStack Query?', a: 'Often not. Most of what was in the store was server data. What remains is little: a cart draft, UI settings. For that, context, the URL or a small store is enough. With complex client-side rules, such as an editor with undo, a store is still a good choice.' },
  ],
  practice: ['mini-query', 'cache', 'optimistic'],
  docs: ['learn/you-might-not-need-an-effect#fetching-data', 'reference/react/useSyncExternalStore'],
} satisfies ChapterBrief
