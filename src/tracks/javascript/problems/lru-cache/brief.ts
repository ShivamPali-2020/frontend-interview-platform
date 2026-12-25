import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 8,
  title: 'The gallery that ate the phone',
  setting: 'Scroll for two minutes and the photo app closes itself. The cache is doing exactly what it was told: keep everything.',
  difficulty: 'Intermediate',
  minutes: 40,
  concepts: ['LRU cache', 'Map ordering', 'memory'],
  exports: ['LruCache'],
  story: [
    'Your photo gallery keeps decoded images in memory so that scrolling back feels instant. It never lets go of any.',
    'On a laptop it is wonderful. On a three-year-old phone, the browser runs out of memory and kills the tab.',
  ],
  problem: 'A cache without a limit is a memory leak with good intentions. The app must decide what to forget.',
  api: `class LruCache {
  constructor(capacity)
  get(key)         // the value, or undefined
  set(key, value)
  has(key)
  size             // number of entries
}`,
  example: `const photos = new LruCache(2)
photos.set('a', 1)
photos.set('b', 2)
photos.get('a')     // 1, so 'a' was used most recently
photos.set('c', 3)  // full: forgets 'b'
photos.has('b')     // false`,
  requirements: [
    'Holds at most `capacity` entries. `capacity` is at least 1.',
    'When a new key does not fit, the least recently used entry is removed.',
    '`get` and `set` both count as using an entry. `has` does not.',
    'Setting an existing key updates its value and removes nothing.',
    'Keys and values can be anything, including `undefined` as a value.',
    '`get` and `set` do not get slower as the cache grows.',
  ],
  constraints: ['No libraries.', 'Do not store timestamps or sort entries.'],
  edgeCases: ['Which built-in structure already remembers an order?', 'What moves an entry to the back of that order?'],
  twist: {
    story: 'Capacity counts photos, but one panorama weighs as much as fifty thumbnails. The browser also keeps every image alive until its object URL is released, and nobody is releasing them.',
    requirements: [
      'Accept `new LruCache(capacity, { maxWeight, weigh, onEvict })`. All are optional.',
      '`weigh(value)` returns the weight of a value. The total never exceeds `maxWeight`; as many old entries as needed are removed, oldest first.',
      '`set` returns `true` when the value is stored. A value heavier than `maxWeight` is not stored: `set` returns `false`, and any earlier value for that key is removed.',
      '`onEvict(key, value)` runs once for each stored value that leaves: pushed out, replaced or deleted. By then the cache no longer holds it.',
      'Setting the identical value again counts as use, not as leaving.',
      'Add `delete(key)`, which returns whether something was removed.',
    ],
  },
  discovery: [
    'You built a least recently used cache. The bet is simple: what was needed recently will probably be needed again soon.',
    'A `Map` remembers insertion order. Deleting and adding a key again moves it to the end, so the first key is always the oldest.',
    'The twist is about ownership. Whoever stores a resource must also say when it is released, and every way out must lead through the same door.',
  ],
  tradeoffs: [
    'A doubly linked list with a map is the textbook answer. In JavaScript a `Map` gives the same cost with far less code.',
    'Least recently used fails on long one-way scrolls, where everything is new. Least frequently used handles that but adapts slowly.',
    'Weights are estimates. Decoded images use width x height x 4 bytes, not the size of the file.',
  ],
  production: [
    'Call `URL.revokeObjectURL` when an image leaves, or the memory never returns.',
    '`WeakMap` is not a cache with a limit. It only forgets keys that nothing else uses.',
    'Measure in the memory panel on a real, cheap phone.',
  ],
  interview: [
    'Why is `get` constant time here?',
    'How would you add an expiry time as well?',
    'When does an LRU cache make things slower?',
    'How would you find out that a cache is leaking?',
  ],
} satisfies ProblemBrief
