import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 22,
  title: 'The total that was one step behind',
  setting: 'Change the quantity and the total updates. Change it again and it shows the previous total. Nobody knows who is supposed to refresh what.',
  difficulty: 'Advanced',
  minutes: 60,
  concepts: ['reactivity', 'dependency tracking', 'signals'],
  exports: ['signal', 'computed', 'effect', 'batch'],
  story: [
    'Your quote calculator has thirty connected fields. Each one updates the others by hand, and every new field adds another call someone will forget.',
    'A spreadsheet solves this without anyone thinking about it. You decide to build that feeling in a few dozen lines.',
  ],
  problem: 'Values that depend on other values are kept in step by hand. The relationships should be written once and hold by themselves.',
  api: `signal(initial)  // { value } readable and writable
computed(fn)     // { value } calculated from other values
effect(fn)       // runs fn now and after changes; returns stop()`,
  example: `const price = signal(10)
const quantity = signal(2)
const total = computed(() => price.value * quantity.value)

const stop = effect(() => console.log(total.value))  // logs 20
quantity.value = 3                                   // logs 30
stop()`,
  requirements: [
    'Reading `.value` inside `computed` or `effect` is enough to depend on it. Nothing is registered by hand.',
    '`effect` runs immediately, then again, synchronously, whenever something it read has changed.',
    '`computed` calculates only when its value is read, and reuses the result until something it read has changed.',
    'A computed value can depend on other computed values.',
    'Setting a signal to an identical value (`Object.is`) does nothing.',
    '`stop()` ends an effect for good.',
  ],
  constraints: ['No libraries, proxies or timers.', 'Functions passed to `computed` have no side effects.'],
  edgeCases: ['How can a read know who is reading?', 'What happens when an effect reads a computed that reads a signal?'],
  twist: {
    story: 'The calculator works, but the screen flickers: for a moment it shows a new price with an old discount. Resetting the form redraws it thirty times. And effects that start timers never clean up after themselves.',
    requirements: [
      'After one change, an effect runs at most once, and everything it reads is up to date. It never sees a mix of old and new values.',
      'If a computed is recalculated but its value is identical, effects that depend only on it do not run.',
      'Dependencies follow the last run. If a condition means a signal is no longer read, changing it triggers nothing.',
      '`batch(fn)` delays effects until `fn` has finished, so several changes cause one run. Reading a computed inside a batch gives the current value. Batches can be nested, and `batch` returns what `fn` returns.',
      'An effect may return a cleanup function. It runs before the next run and when the effect is stopped.',
    ],
  },
  discovery: [
    'The trick is one variable holding whoever is running now. Every read checks it and introduces the two parties to each other.',
    'Changes travel in two steps. First a warning goes out that something may be outdated. Then values are recalculated only when someone asks. That is why nobody sees a half-finished picture.',
    'Version numbers answer the question "did my inputs really change?" without comparing values again.',
  ],
  tradeoffs: [
    'Signals update precisely what changed. React compares whole component results, which is easier to reason about but does more work.',
    'Automatic tracking feels like magic until a read happens after an `await`, where nobody is listening any more.',
    'Effects are for the world outside, such as the DOM or storage. Using them to copy one signal into another recreates the original mess.',
  ],
  production: [
    'Solid, Vue, Angular, Preact and MobX share this core. A proposal to add signals to JavaScript exists.',
    'A long-lived signal keeps references to everything that read it. Real libraries release computed values nobody watches.',
    'Give effects an owner, such as a component, that stops them all together.',
  ],
  interview: [
    'What is a glitch in reactive systems, and how did you prevent it?',
    'Compare signals with React state and memoization.',
    'Why does tracking stop after `await`?',
    'How would you find out why an effect ran?',
  ],
} satisfies ProblemBrief
