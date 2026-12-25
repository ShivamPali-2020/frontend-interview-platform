import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 23,
  title: 'The promise nobody kept',
  setting: 'A smart TV shows your sign-in page and then nothing. Its browser is from 2013, and it has never heard of a Promise.',
  difficulty: 'Advanced',
  minutes: 60,
  concepts: ['build your own Promise', 'microtasks', 'chaining'],
  exports: ['MyPromise'],
  story: [
    'Your streaming app runs on televisions that nobody updates. Every screen uses promises, and on the oldest models they do not exist.',
    'The existing replacement library is large and unmaintained. The team decides to write one small version that everybody understands.',
  ],
  problem: 'You use promises every day. Now their exact behaviour matters: when callbacks run, what a chain passes on, and where an error goes.',
  api: `class MyPromise {
  constructor(executor)            // executor(resolve, reject) runs immediately
  then(onFulfilled, onRejected)    // returns a new MyPromise
}`,
  example: `new MyPromise((resolve) => setTimeout(resolve, 100, 20))
  .then((n) => n + 1)
  .then((n) => { throw new Error('lost at ' + n) })
  .then(null, (error) => console.log(error.message))  // 'lost at 21'`,
  requirements: [
    'The executor runs immediately. If it throws, the promise is rejected with that error.',
    'Only the first `resolve` or `reject` counts.',
    'Callbacks run in a microtask, never during `then` or `resolve`, and in the order they were added. This also applies to a promise that is already settled.',
    '`then` returns a new promise. It is fulfilled with what the callback returns, or rejected with what it throws. That includes values returned by `onRejected`.',
    'If the matching callback is not a function, the value or error passes through unchanged.',
    '`then` can be called several times on the same promise.',
  ],
  constraints: ['Do not use `Promise` or `async` functions. `queueMicrotask` is allowed.', 'For now, callbacks return ordinary values, not promises.'],
  edgeCases: ['What are the possible states, and which changes between them are allowed?', 'What should happen when `then` is called before and after settling?'],
  twist: {
    story: 'The sign-in works, but the profile screen shows "[object Object]". Its callback returns another promise, and nobody waits for it. Analytics uses its own promise-like objects, one of which calls back twice.',
    requirements: [
      'If a callback returns a promise, or any object or function with a `then` method, the chain waits for it and takes its result. The same applies to a value given to `resolve`.',
      'Promise-like objects are not trusted: only their first call counts, and if `then` throws before that, the promise is rejected.',
      'A promise that is resolved with itself is rejected with a `TypeError`.',
      'Add `catch(onRejected)`, and static `MyPromise.resolve(value)` and `MyPromise.reject(reason)`. `MyPromise.resolve` returns a `MyPromise` unchanged.',
      'Add `finally(callback)`. The callback gets no arguments, the original result passes through, and the chain waits if it returns a promise. If the callback throws or its promise rejects, that error wins.',
    ],
  },
  discovery: [
    'A promise is a small state machine with a list of people to notify. It moves once, from pending to a result, and never back.',
    'Chaining works because `then` creates a new promise and connects it to the outcome of your callback.',
    'Resolved does not mean fulfilled. Resolving with another promise means "I will do whatever that one does".',
  ],
  tradeoffs: [
    'Always calling back later costs a moment, but code after `then` can rely on running first. Mixing both is a famous source of bugs.',
    'Treating anything with a `then` method as a promise let libraries work together before the standard existed. It also surprises objects that happen to have such a method.',
    'Promises cannot be cancelled. That keeps them safe to share, and is why `AbortSignal` is a separate thing.',
  ],
  production: [
    'Load replacements only in browsers that need them.',
    'Report `unhandledrejection` events. A forgotten `catch` is otherwise invisible to you.',
    'Real implementations follow the Promises/A+ rules, which come with a public set of tests.',
  ],
  interview: [
    'What is the difference between `then(a, b)` and `then(a).catch(b)`?',
    'Why do promise callbacks run before `setTimeout` callbacks?',
    'What does an `async` function add on top of this?',
    'What happens to an error thrown inside `finally`?',
  ],
} satisfies ProblemBrief
