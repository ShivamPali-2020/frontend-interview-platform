import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 14,
  title: 'One keystroke, four hundred renders',
  setting: 'Typing a coupon code redraws the entire checkout. The cart, the map and the footer all hear about every letter.',
  difficulty: 'Advanced',
  minutes: 50,
  concepts: ['build your own Redux', 'reducers', 'middleware'],
  exports: ['createStore'],
  story: [
    'Your checkout passes state through nine levels of components. To change a price at the bottom, you edit eight files that do not care about prices.',
    'You decide to build one small store: a single place for state, one way to change it, and a way to listen.',
  ],
  problem: 'State is shared by many parts of the screen, but nobody can say who changed it or who needs to know.',
  api: `createStore(reducer, initialState)
// returns { getState(), dispatch(action), subscribe(listener) }
// reducer(state, action) returns the next state`,
  example: `const store = createStore((n, action) => (action.type === 'add' ? n + 1 : n), 0)
const stop = store.subscribe((state, previous) => console.log(previous, '->', state))
store.dispatch({ type: 'add' })  // logs 0 -> 1
stop()`,
  requirements: [
    '`dispatch` runs the reducer, stores the result, then notifies listeners. It returns the action.',
    'Listeners run in the order they subscribed and receive `(state, previousState)`.',
    '`getState` inside a listener already returns the new state.',
    'If the reducer returns the identical state, nobody is notified.',
    '`subscribe` returns a function that removes that listener.',
    'If the reducer throws, the error reaches the caller and the state stays as it was.',
  ],
  constraints: ['No libraries.', 'The store never copies or inspects the state.'],
  edgeCases: ['How can the store tell whether anything changed, without looking inside?', 'What if a listener dispatches?'],
  twist: {
    story: 'Everything works, and everything still redraws. The footer only cares about the total. Then a listener that applies free shipping dispatches again, and the summary shows an old price after the new one. Support also wants every action logged, without touching the reducers.',
    requirements: [
      '`subscribe(listener, selector)` calls the listener only when `selector(state)` has changed, with `(selected, previousSelected)`.',
      'A third argument, `isEqual(a, b)`, decides what counts as changed. The default is `Object.is`.',
      'If a listener dispatches, later listeners are told only about the newest state, once. Nobody ever hears about an older state after a newer one.',
      'Dispatching inside a reducer throws an error. The store keeps working afterwards.',
      '`createStore(reducer, initialState, middlewares)` accepts functions shaped `({ getState, dispatch }) => (next) => (action) => result`. The first one is outermost, and `dispatch` returns its result.',
      'The `dispatch` given to a middleware sends the action through the whole chain.',
    ],
  },
  discovery: [
    'You built the core of Redux. The rule that the reducer returns a new object for a new state is what lets one `===` answer "did anything change?"',
    'Selectors move the decision to redraw from the store to the listener, who knows what it needs.',
    'Each listener remembers the last value it was told about. Comparing with that, instead of with the state before this dispatch, also solves the ordering problem.',
  ],
  tradeoffs: [
    'One store makes changes easy to trace. Local state is still better for things only one component needs.',
    'A selector that builds a new array each time always looks changed. Memoize it, or pass a comparison.',
    'Middleware is powerful because it can do anything, which also makes the path of an action harder to follow.',
  ],
  production: [
    'In React, connect a store with `useSyncExternalStore`, which prevents parts of one screen from showing different states.',
    'Server data belongs in a query cache. Most "global state" turns out to be that.',
    'Log actions, not states, and remove personal data first.',
  ],
  interview: [
    'Why must reducers be pure?',
    'Compare context with an external store for frequently changing values.',
    'How would you support time travel debugging?',
    'What is tearing in concurrent React?',
  ],
} satisfies ProblemBrief
