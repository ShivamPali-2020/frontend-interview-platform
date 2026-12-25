import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 2,
  title: 'Eleven requests for ‘headphones’',
  setting: 'A shopper types one word and the search service receives eleven requests. The sale starts tonight.',
  difficulty: 'Intermediate',
  minutes: 45,
  concepts: ['timers', 'closures', 'this'],
  exports: ['debounce', 'throttle'],
  story: [
    'Your marketplace searches on every keystroke. The backend team has a chart showing that nine in ten search requests are thrown away unread.',
    'The product page has a similar problem. Its scroll handler updates a progress bar and reports analytics hundreds of times a second, and cheap phones stutter.',
  ],
  problem: 'Two noisy events need two kinds of quiet. Search should wait until typing pauses. Scrolling should respond at once, then at a steady pace.',
  api: `debounce(fn, wait)  // returns a function
throttle(fn, wait)  // returns a function`,
  example: `const search = debounce((text) => console.log(text), 300)
search('h'); search('he'); search('hea')
// 300ms after the last call: logs "hea"

const track = throttle((y) => console.log(y), 100)
track(0); track(5); track(9)
// logs 0 immediately, ignores 5 and 9`,
  requirements: [
    '`debounce` runs `fn` once, `wait` ms after the most recent call, with that call\'s arguments.',
    '`throttle` runs `fn` immediately, then ignores calls until `wait` ms have passed. The next call after that runs immediately.',
    'Both pass on `this` and all arguments.',
    'Each returned function keeps its own timing, even when they wrap the same `fn`.',
  ],
  constraints: ['No libraries.', 'Do not run anything on an interval while idle.'],
  edgeCases: ['Which call supplies `this`?', 'What should happen to a pending search when the user leaves the page?'],
  twist: {
    story: 'Search shipped, and new requests arrived. Pressing Enter should search now instead of waiting. Leaving the page should drop the pending search. The "Save" button should react to the first click, not the last. And the scroll bar stops at 97% because the final event was ignored.',
    requirements: [
      '`debounce` accepts `{ leading, trailing }` as a third argument, defaulting to `false` and `true`.',
      'With `leading: true`, the first call of a burst runs immediately. The trailing run then happens only if more calls arrived during the wait. A burst ends after `wait` ms without calls.',
      'Debounced functions have `cancel()`, which drops the pending run and ends the burst, and `flush()`, which performs the pending run now. `flush()` with nothing pending does nothing.',
      '`throttle` accepts `{ trailing: true }`, defaulting to `false`. If calls were ignored during the window, the latest one runs when the window ends, and that run starts a new window.',
      'Throttled functions have `cancel()`, which drops any pending run and lets the next call run immediately.',
    ],
  },
  discovery: [
    'Debounce answers "has it stopped yet?" by restarting a timer on every call. Throttle answers "has enough time passed?" by closing a gate and reopening it later.',
    'Both keep private state in a closure, which is why every wrapped function has its own timing.',
    'The options only look like small additions. They force you to separate two ideas: whether a burst is active, and whether there is a call waiting to be delivered.',
  ],
  tradeoffs: [
    'Debouncing search reduces requests but adds delay to every result. Around 150 to 300ms is a common range; measure rather than guess.',
    'Debounce does not fix out-of-order responses. A slow old request can still overwrite a new one, so you also need cancellation or a request check.',
    'For visual work, `requestAnimationFrame` is usually a better throttle than a fixed number of milliseconds because it matches the screen.',
    'In React, `useDeferredValue` delays rendering, not network requests. It solves a different problem.',
  ],
  production: [
    'Creating a debounced function during render makes a new timer each time. Keep it stable and cancel it on unmount.',
    'Flush important work such as autosave before the page is hidden.',
    'Use passive scroll listeners, or `IntersectionObserver` when you only need visibility.',
  ],
  interview: [
    'Explain debounce and throttle to a designer, without code.',
    'Your debounced React handler still fires for every key. What are the likely causes?',
    'How would you test this without waiting for real time?',
    'What would you do about a slow response arriving after a newer one?',
  ],
} satisfies ProblemBrief
