import type { ProblemBrief } from '@/kinds/problems'

export default {
  order: 28,
  title: 'The reducer with nine hundred lines',
  setting: 'To mark one notification as read, you copy five nested objects by hand. You miss one, and the screen does not update.',
  difficulty: 'Advanced',
  minutes: 60,
  concepts: ['build your own Redux Toolkit', 'memoized selectors', 'Proxy'],
  exports: ['combineReducers', 'createSelector', 'createSlice'],
  story: [
    'Your app has a store: one state, one reducer, one way to change it. That was elegant with three actions. Now there are two hundred, in a single `switch`, and four teams edit it every day.',
    'The profiler adds bad news. A list of open tickets is filtered again for every key someone types, anywhere.',
  ],
  problem: 'One big function should become many small ones, without losing the promise that everything rests on: what did not change stays the same object.',
  api: `combineReducers({ key: reducer })     // returns one reducer
createSelector(...inputs, combine)   // returns selector(state, ...args)`,
  example: `const root = combineReducers({ tickets: ticketsReducer, user: userReducer })
root(undefined, { type: 'start' })  // { tickets: [...], user: {...} }

const openTickets = createSelector(
  (state) => state.tickets,
  (tickets) => tickets.filter((t) => t.open),
)
openTickets(state) === openTickets(state)  // true, filtered only once`,
  requirements: [
    'The combined reducer gives each reducer its own part of the state and the action, and collects the results under the same keys.',
    'If the state is `undefined`, every reducer receives `undefined` and supplies its initial value.',
    'If no part changed (`Object.is`), the combined reducer returns the same state object.',
    'If a reducer returns `undefined`, throw an error whose message contains its key.',
    'A selector calls every input function with all its arguments, and passes their results to `combine`.',
    '`combine` runs only if at least one of those results differs from the last call (`Object.is`). Otherwise the selector returns the same result as before.',
  ],
  constraints: ['No libraries. `Proxy` is allowed.', 'The state consists of plain objects, arrays and simple values.'],
  edgeCases: ['Can a combined reducer be combined again?', 'What if the memoized result is `undefined`?'],
  twist: {
    story: 'The files are small now, and everyone still writes `...state, items: state.items.map(...)` all day. Every third bug is a forgotten copy. A new colleague simply writes `ticket.open = false` and asks: "Why can it not just work like that?"',
    requirements: [
      'Add `createSlice({ name, initialState, reducers })`, which returns `{ reducer, actions }`. `actions.close(7)` creates `{ type: \'tickets/close\', payload: 7 }` for a slice named `tickets`.',
      'Each function in `reducers` receives `(state, action)` and may simply change the state it gets, at any depth. The real state is never modified.',
      'The result contains new objects only on the way to a change. Everything else is the same object as before.',
      'If nothing is different in the end, the same state is returned. That includes setting an identical value and unknown actions.',
      'A function may return a new state instead of changing the old one. This also works for a simple state such as a number.',
      'Array methods work, and results may be mixed: `state.items = state.items.filter((i) => i.open)` stores ordinary objects, not wrappers. Untouched items stay the same objects.',
    ],
  },
  discovery: [
    'Combining is splitting the state, delegating and collecting. Returning the old object when nothing changed is one line, and the reason that screens stay quiet.',
    'A selector is a function with a memory of one. That is enough, because the state rarely differs between two calls.',
    'You built the idea behind Immer: hand out a copy that is made only where someone looks, and compare at the end.',
  ],
  tradeoffs: [
    'Writing changes directly is short and safe inside a slice, and wrong everywhere else. Newcomers must learn where the line is.',
    'A selector used by many components with different arguments keeps forgetting. Give each one its own, or a larger memory.',
    'Every slice sees every action. That is flexible, and makes it hard to know who reacts.',
  ],
  production: [
    'Redux Toolkit is this, with TypeScript types, devtools and Immer. Use it rather than your own.',
    'Immer also freezes its results during development, which catches changes outside of a reducer.',
    'Return a selector result with `useSelector` only if it is memoized. A new array each time redraws the component each time.',
  ],
  interview: [
    'Why does Redux need immutable updates?',
    'How does Immer work?',
    'When would you choose Redux today, and when not?',
    'What does `createAsyncThunk` add, and how is it related to middleware?',
  ],
} satisfies ProblemBrief
