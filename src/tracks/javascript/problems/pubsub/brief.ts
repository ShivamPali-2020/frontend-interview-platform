import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 1,
  title: 'The order that told everyone',
  setting: 'One order is placed. Four teams need to know, and checkout is calling each of them by hand.',
  difficulty: 'Intermediate',
  minutes: 35,
  concepts: ['PubSub', 'closures', 'decoupling'],
  exports: ['PubSub'],
  story: [
    'You work on a food delivery app. When a customer places an order, `placeOrder()` calls the restaurant screen, the customer tracker, the rider alert and analytics, one after another.',
    'Last week marketing asked for a loyalty banner. The change touched checkout, conflicted with two other branches and shipped a bug that stopped riders from being alerted.',
  ],
  problem: 'Checkout knows about every feature that cares about an order. Each new listener means editing the most critical code in the product.',
  api: `class PubSub {
  subscribe(event, handler)  // returns an unsubscribe function
  publish(event, payload)
}`,
  example: `const orders = new PubSub()
const stop = orders.subscribe('placed', (order) => console.log(order.id))

orders.publish('placed', { id: 7 }) // logs 7
stop()
orders.publish('placed', { id: 8 }) // logs nothing`,
  requirements: [
    'An event can have many subscribers. They run synchronously, in the order they subscribed.',
    'Every subscriber receives the published payload.',
    '`subscribe` returns a function that removes only that subscription. Calling it again does nothing.',
    'Subscribing the same function twice creates two independent subscriptions.',
    'Publishing an event nobody listens to does nothing.',
    'Any string is a valid event name, including `constructor`.',
    'Separate `PubSub` instances never share subscribers.',
  ],
  constraints: ['No libraries, `EventTarget` or Node `EventEmitter`.', 'Subscribing should not get slower as subscribers are added.'],
  edgeCases: [
    'What identifies a subscription, if the same function can be used twice?',
    'What remains in memory after the last subscriber leaves?',
  ],
  twist: {
    story: 'Friday, 8pm. The analytics handler throws on a malformed coupon, and riders stop receiving orders because they subscribed after it. Meanwhile, a one-time "first order" banner removes itself while an event is still being delivered, and the subscriber behind it gets skipped.',
    requirements: [
      'If a subscriber throws, the others still run. `publish` returns an array of the thrown errors, empty when all is well.',
      'Each `publish` delivers to exactly the subscribers present when it started. Unsubscribing or subscribing during delivery affects only later publishes.',
      'Add `once(event, handler)`. It runs at most one time, even if the handler publishes the same event again. It also returns an unsubscribe function.',
    ],
  },
  discovery: [
    'You built PubSub by separating the fact that something happened from the code that reacts to it. Checkout now announces an order and has no idea who is listening.',
    'The unsubscribe function is a closure: it remembers exactly which subscription it owns, so callers do not need to keep the event name and handler around.',
    'The twist is about iteration. Changing a collection while looping over it produces skipped or surprise deliveries. Taking a snapshot gives each publish a clear, fixed audience.',
  ],
  tradeoffs: [
    'Direct calls are easier to trace and type. Use PubSub when the sender should not know its listeners, not as a default way to call functions.',
    'Delivering synchronously keeps ordering simple, but a slow subscriber blocks the publisher. Queueing with `queueMicrotask` changes when errors and state updates appear.',
    'Returning errors makes failures visible to the publisher. An `onError` callback or `reportError` is often better, because publishers tend to ignore return values.',
    'A snapshot costs one array copy per publish. That is usually far cheaper than debugging a skipped handler.',
  ],
  production: [
    'In React, subscribe in an effect and return the unsubscribe function. Forgetting to do so is a classic memory leak.',
    'Type the event map in TypeScript so names and payloads cannot drift apart.',
    'Hidden control flow is the real cost at scale. Log events in development and keep event names in one place.',
  ],
  interview: [
    'How do PubSub and the Observer pattern differ?',
    'A component subscribes on mount and the app slows down over an hour. How would you find the cause?',
    'How would you let late subscribers receive the last event? What could go wrong?',
    'When would you choose a state manager over an event bus?',
  ],
} satisfies ProblemBrief
