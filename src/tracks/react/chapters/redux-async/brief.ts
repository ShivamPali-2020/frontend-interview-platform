import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 7,
  order: 6,
  title: 'No orders today, enjoy your break',
  setting: 'The kitchen in Mumbai reads this sentence, takes off the aprons and goes home. There were forty orders.',
  minutes: 18,
  concepts: ['Thunks', 'Request status', 'Memoized selectors', 'RTK Query'],
  story: [
    'It is a quarter past seven in Mumbai. The screen in the kitchen says: "No orders today. Enjoy your break!" The cook is pleased, waits ten minutes to be polite, and leaves.',
    'At noon the first customer calls. Then the second. There had been forty orders. The server had restarted at seven, as it does every morning, and the one request of the screen had failed.',
    'You read the code. There is a `pending`, there is a `rejected`, and there is even a `loading`. Somebody had thought of the error. They had only not told anybody.',
  ],
  observe: [
    'Watch the screen after the start. The first request fails, as it does every morning. What would you believe as a cook?',
    'Look for the place in `ordersSlice.ts` where the error arrives. What does the state know about it afterwards?',
    'Press "Sound" a few times and read the console.',
  ],
  predict: {
    question: 'After the failure, the state is `{ loading: false, list: [] }`. What does it look like after a successful request on a day without orders?',
    options: [
      '`{ loading: false, list: null }`',
      'Exactly the same. The state cannot tell the two situations apart.',
      '`{ loading: true, list: [] }`',
    ],
    answer: 1,
    why: 'The information was there, in the action `rejected`, and the reducer threw it away. The component cannot show what the state does not know. This is not a problem of the display, but of the model.',
  },
  discovery: [
    'Write down the situations that the screen must distinguish: nothing asked yet, asking, here are the orders, there are no orders, I do not know because it failed. A boolean has two values. There are more situations than that.',
    { code: `type OrdersState = {\n  status: 'idle' | 'loading' | 'ready' | 'failed'\n  list: Order[]\n}` },
    'Now `rejected` has something to say, and the component can be honest. "I could not ask" is a different sentence from "there is nothing".',
    'The second problem is quieter. The sound has nothing to do with the orders, and still the list renders. Its selector uses `filter`, and a new list is a new list, even if the same orders are in it. After every action in the whole app, the selector runs and delivers something "different".',
    { code: `export const selectOpenOrders = createSelector(\n  [(state: RootState) => state.orders.list],          // what goes in\n  (list) => list.filter((order) => !order.done),      // calculated only if it has changed\n)` },
    'You know this from `useMemo`. The difference is the place. A selector belongs to the slice, and every component that uses it shares the result.',
  ],
  visual: {
    kind: 'steps',
    lanes: ['Screen', 'Thunk', 'Store', 'Server'],
    frames: [
      { note: 'The screen has just started. Nobody has asked yet, and the state says so.', at: [['Loading…'], [], ['status: idle'], []] },
      { note: 'The component dispatches the thunk. It reports `pending` and sends the request. From now on, only the thunk waits.', at: [['Loading…'], ['waiting'], ['status: loading'], ['GET /orders']] },
      { note: 'A good day. The answer arrives, the thunk reports `fulfilled`, and the reducer keeps the list.', at: [['+Paneer thali, Idli sambar'], [], ['+status: ready'], ['200, three orders']] },
      { note: 'A bad day, as it was. The reducer only turned off `loading`. What remains looks exactly like a day without orders.', at: [['!No orders today'], [], ['!loading: false, list: []'], ['503']] },
      { note: 'A bad day, told honestly. The state remembers the failure, and the cook knows what to do.', at: [['+Could not be loaded', '+Try again'], [], ['status: failed'], ['503']] },
    ],
  },
  challenge: 'After a failure, show an error with `role="alert"` and a button "Try again", which loads the orders once more. "No orders today" may appear only after a successful answer without open orders. And the sound button must not render `OrderList`. Leave the line with `console.log` in place.',
  fix: [
    'One word, `status`, replaced the boolean, and `failed` got a sentence and a button. The selector moved into the slice and received a memory.',
    'And now the honest question: would you write this by hand in a new project? These are orders from a server, so RTK Query would be the better choice. Then `ordersSlice.ts` disappears, and the component gets `data`, `isError` and `refetch` from one Hook. It is worth having built it once by hand, because now you know what the Hook does for you.',
    'With this, the story comes to its end. In chapter [[components]], Dabba was one file with 900 lines and two different times for lunch. Today it cooks in three cities, and you know for each piece of state who owns it, who needs it and what happens if it fails.',
    'If you look back, this course was not a list of tricks. It was a few questions, again and again. Can I calculate this? Who owns it? What does React compare? What happens when the answer is late, or never comes? And who, except me, has to understand this in a year? Senior engineers do not know more answers. They ask these questions earlier.',
  ],
  twist: {
    story: 'To be safe, the screen now loads the orders every ten seconds. Sometimes a cook marks an order as done, it disappears, comes back for a moment, and disappears again. Why, and what do you do?',
    answer: [
      'A request was already on its way when the cook pressed the button. Its answer is a photo from before the click, and it overwrites the newer state. The next request corrects it.',
      'Who wins should not depend on the network. The simple rule: ignore an answer if something was changed after its request had started. In a slice, remember the `requestId` of the last valid request in `pending`, delete it with each change, and compare it in `fulfilled`.',
      { code: `.addCase(loadOrders.pending, (state, action) => { state.valid = action.meta.requestId })\n.addCase(orderDone.pending, (state) => { state.valid = null })\n.addCase(loadOrders.fulfilled, (state, action) => {\n  if (state.valid === action.meta.requestId) state.list = action.payload\n})` },
      'With RTK Query, you change the cache at once in `onQueryStarted`, undo it if the request fails, and invalidate the tag at the end. The polling itself is an option of the Hook, `pollingInterval`.',
      'And if the kitchen must know within a second: do not ask, let the server speak. Chapter [[live-data]] shows how, and its messages can go directly into the same cache.',
    ],
  },
  practices: {
    do: [
      'Give each request one `status`, and show something for every value.',
      'Say honestly when you do not know something, and offer a way to try again.',
      'Put selectors next to the slice, and give a memory to those that build a list or an object.',
      'Use RTK Query for data of the server as soon as Redux is in the project.',
    ],
    avoid: [
      '`rejected` without a consequence for the screen.',
      '`await dispatch(…)` without `unwrap()`, when the next line depends on success.',
      '`createSelector` everywhere. A selector that returns a number or a stored object does not need it.',
    ],
  },
  review: [
    'Thunks are for processes, and query libraries are for data. If you find ten slices with `pending`, `fulfilled` and `rejected`, somebody has written ten small query libraries.',
    'A selector with a parameter, such as the orders of one city, should not build a new selector during rendering. Pass the parameter as an input: `selectByCity(state, city)`.',
    'Normalising costs readability. For data that you only show and reload, it brings nothing. For an editor or a chat it is nearly always right.',
    'Errors need a plan for the whole product: which ones repeat by themselves, which ones get a button, and which ones go to the monitoring? Decide this once, not in each slice.',
  ],
  questions: [
    { level: 'Core', q: 'What is a thunk in Redux, and why do you need it?', a: 'A function that I dispatch in place of an object. A middleware calls it with `dispatch` and `getState`. Reducers must be pure and cannot wait, so asynchronous work happens in the thunk, and it reports the results with normal actions.' },
    { level: 'Core', q: 'What does `createAsyncThunk` do for you?', a: 'It takes a name and an async function, and dispatches `pending`, `fulfilled` or `rejected` around it. A slice handles these in `extraReducers`. It also provides a `requestId`, a signal to cancel, `condition` to prevent a start, and `rejectWithValue` for expected errors. The returned promise always succeeds, so I use `unwrap` to get the result or the error.' },
    { level: 'Core', q: 'When does a selector need `createSelector`?', a: 'When it returns a new reference each time, such as with `filter` or `map`. `useSelector` compares by reference, so the component would render after every action. `createSelector` calculates again only if its inputs have changed. For a number, a text or an object that is stored as it is, I do not need it.' },
    { level: 'Senior', q: 'When do you use RTK Query, and when a thunk?', a: 'RTK Query for reading and changing data of the server: it has caching, sharing, status, polling and invalidation with tags. A thunk for a process that reads the state, has several steps or combines requests. Without Redux in the project I would not add it only for requests, and use TanStack Query.' },
    { level: 'Senior', q: 'What does it mean to normalise state, and when is it worth it?', a: 'Each entity is stored once, under its id, and other places hold only ids. An update happens in one place, and access by id is fast. `createEntityAdapter` provides the functions. It is worth it when entities appear in several lists and are changed on the client. For lists that are only shown, a query cache with invalidation is simpler.' },
    { level: 'Senior', q: 'A late response overwrites a newer change in the store. How do you prevent it?', a: 'The response shows the state from before the change. I remember which request is valid, for example by its `requestId`, make it invalid with each local change, and ignore other answers. I can also cancel the request. Versions or timestamps from the server are the most robust. RTK Query offers an optimistic update with undo, and invalidation at the end.' },
  ],
  practice: ['mini-query', 'retry', 'optimistic'],
  docs: ['https://redux.js.org/tutorials/essentials/part-5-async-logic', 'https://redux.js.org/usage/deriving-data-selectors', 'https://redux.js.org/tutorials/essentials/part-7-rtk-query-basics'],
} satisfies ChapterBrief
