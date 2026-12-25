import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 7,
  order: 5,
  title: 'Five files, and nothing happens',
  setting: 'The coupon button is beautiful. You press it, and the bill does not move by one rupee.',
  minutes: 18,
  concepts: ['Redux Toolkit', 'Actions and reducers', 'Slices', 'Immer'],
  story: [
    'Dabba has bought a small company from Bengaluru, and with it a website that was written in 2018. It uses Redux, and you have the honour of adding a coupon to it.',
    'You add a constant in `constants.ts`. Then a function in `actions.ts`, a case in `reducer.ts`, a type, and a button in `App.tsx`. Five places for one coupon. The code compiles, and nobody complains in the review.',
    'You press the button. Nothing. No error, no warning, no red text. And while you search, Zoya finds something else: "Remove the last dish" does nothing either. Until you add another dish. Then the removed one is suddenly gone as well.',
  ],
  observe: [
    'Add both dishes and press "Use the 20% coupon". Look at the bill, and at the console.',
    'Press "Remove the last dish". Does the list change?',
    'Now press "Add" once. What changes at the same moment?',
  ],
  predict: {
    question: 'You dispatch an action, and the state stays the same. Redux says nothing. Why is there no error?',
    options: [
      'The error is hidden, because the store was created in the old way.',
      'An action that no reducer knows is allowed. Each reducer returns its state, and that is all.',
      'The button is not connected to the store.',
    ],
    answer: 1,
    why: 'Every action goes to every reducer, and most of them have no interest in it. That is the normal case. So Redux cannot know that this action was meant for somebody. A misspelled name looks exactly like an event that nobody needs.',
  },
  discovery: [
    'The first fault is a missing letter. `actions.ts` sends `COUPON_USE`, and the reducer waits for `COUPON_USED`. There was a constant for it, but nothing forces you to use it.',
    'The second one is older. `state.dishes.pop()` changes the list in place, and the reducer returns the same object. React Redux compares by reference, sees the same state, and does nothing. The next "Add" makes a copy, and with it the old change comes to light. This is chapter [[immutable]], in a different coat.',
    'You could repair both in two minutes. But look at them again. Both are mistakes that people make because they do by hand what a machine could do: writing the same name twice, and copying objects.',
    { code: `const cartSlice = createSlice({\n  name: 'cart',\n  initialState: { dishes: [] as Dish[], discount: 0 },\n  reducers: {\n    couponUsed(state, action: PayloadAction<number>) {\n      state.discount = action.payload\n    },\n    lastDishRemoved(state) {\n      state.dishes.pop()\n    },\n  },\n})` },
    'Now the name exists once. The function `couponUsed` is the reducer, and `cartSlice.actions.couponUsed` creates the action for it. If you misspell it in a component, the editor complains before you have saved the file.',
    'And `pop()` is right here. `state` is a draft, and Immer turns your changes into a new object. The same line that was a bug has become the solution.',
  ],
  visual: {
    kind: 'steps',
    lanes: ['Component', 'Action', 'Reducer', 'Store'],
    frames: [
      { note: 'The cart shows what the store says. It has selected the bill, and nothing else.', at: [['shows ₹310'], [], [], ['discount: 0']] },
      { note: 'A click. The component does not change anything. It only reports what has happened.', at: [['shows ₹310', 'dispatch(…)'], ['cart/couponUsed, 20'], [], ['discount: 0']] },
      { note: 'The store gives the action to the reducers, together with the current state. The slice for the cart knows this name.', at: [['shows ₹310'], [], ['cart/couponUsed, 20', 'draft of the state'], ['discount: 0']] },
      { note: 'The reducer changes the draft. Immer makes a new object from it, and the store keeps it.', at: [['shows ₹310'], [], [], ['+discount: 20']] },
      { note: 'The store informs its listeners. The selector returns a different number, so the cart renders. The circle is closed.', at: [['+shows ₹248'], [], [], ['discount: 20']] },
      { note: 'And with a misspelled name? The action arrives, no reducer knows it, and the state stays the same. Nobody says a word.', at: [['shows ₹310 still'], ['!COUPON_USE, 20'], ['!nobody is interested'], ['discount: 0']] },
    ],
  },
  challenge: 'Move the cart into one file `cartSlice.ts` with `createSlice`, and build the store with `configureStore`. Afterwards you can delete `constants.ts`, `actions.ts` and `reducer.ts`. The coupon must take 20% off, and a removed dish must disappear at once. Button texts and the bill stay as they are.',
  fix: [
    'Four files became two, and there is no action name in quotation marks left in the whole app.',
    'The calculation of the bill has moved to a selector next to the slice. The component no longer knows that a discount is stored in percent.',
    '`useAppSelector` and `useAppDispatch` know the types of this store, so no component needs to write `(state: RootState)`.',
    'The old names of the actions, `dishAdded` and `couponUsed`, were good. They say what happened. The team of 2018 had understood Redux. They only had to type too much.',
  ],
  twist: {
    story: 'After an order, five things must happen: empty the cart, remove the coupon, add points, show a message, inform the statistics. A colleague writes five `dispatch` calls in a row in the click handler. It works. What do you say in the review?',
    answer: [
      'The component now knows five parts of the app. Between the calls there are states that should not exist, for example an empty cart that still has a coupon. And whoever adds a sixth thing must find all the places where something is ordered.',
      'Say once what happened, and let the slices answer.',
      { code: `dispatch(orderPlaced(order))\n\n// cartSlice, and in the same way in pointsSlice and messageSlice\nextraReducers: (builder) => builder.addCase(orderPlaced, () => initialState)` },
      'The statistics are different. A reducer must be pure, so it may not send anything. This belongs in a middleware: `createListenerMiddleware` waits for `orderPlaced` and then runs your function. So an event is the seam at which the app can grow, without anybody opening the click handler again.',
    ],
  },
  practices: {
    do: [
      'Name actions after events: `orderPlaced`, `couponUsed`.',
      'Put as much logic as possible into the reducer. There it can be tested without a browser.',
      'Keep the state small, and calculate the rest in selectors.',
      'Create typed Hooks once, and use only them.',
    ],
    avoid: [
      'Actions such as `setLoading` and `setData`. Then the logic is back in the components.',
      'Requests, random numbers or the current time inside a reducer.',
      'Text in a form, or an open menu, in the store.',
    ],
  },
  review: [
    'Redux costs a detour. You no longer see at the button what a click does. You get a complete history for it, and rules in one place. With three developers this is often too much. With thirty it can be a relief.',
    'One store for the whole app does not mean that everything belongs in it. The style guide says so itself: evaluate for each piece of state where it should live.',
    'You can move an old codebase in small steps. Slices work next to old reducers, and Hooks next to `connect`. Begin with the reducer that changes most often.',
    'In an interview, do not say "Redux is outdated". Say which problem it solves, and whether this app has the problem.',
  ],
  questions: [
    { level: 'Core', q: 'Explain the data flow in Redux.', a: 'A component dispatches an action, an object that says what happened. The store passes it through the middleware to the reducer, a pure function that calculates the next state. The store informs its subscribers, their selectors run, and components with a different result render. It always goes in one direction.' },
    { level: 'Core', q: 'What does Redux Toolkit add to Redux?', a: '`createSlice` creates action types and action creators from the reducers. Immer lets me write changes that are applied to a copy. `configureStore` sets up DevTools, thunks and checks during development. RTK Query handles data from the server. It is the recommended way, and `createStore` is marked as deprecated.' },
    { level: 'Core', q: 'Why may you write `state.items.push(item)` in a slice?', a: 'Because `state` is a draft from Immer. It records the changes and creates a new object, and unchanged parts keep their reference. It works only inside `createSlice` and `createReducer`. I either change the draft or return a new value, never both.' },
    { level: 'Senior', q: 'You dispatch an action and nothing changes. How do you find the reason?', a: 'I look in the DevTools. If the action is missing, the handler or a middleware is the problem. If it is there without a difference in the state, no reducer knows the type, or the slice is not registered. If the state changes but the screen does not, I check the selector, or whether somebody changed the state in place.' },
    { level: 'Senior', q: 'Several slices must react to one event. How do you design that?', a: 'I dispatch one action that describes the event, such as `orderPlaced`, and each slice handles it in `extraReducers`. That is one update, without states in between, and the component does not know who listens. Side effects such as tracking go into a listener middleware, because reducers must stay pure.' },
    { level: 'Senior', q: 'How would you bring an old Redux codebase up to date without stopping the work?', a: 'First replace `createStore` with `configureStore`, which immediately gives warnings about changed state. Then convert one reducer at a time into a slice, starting with those that change often. New components use typed Hooks, and `connect` can stay. Server data moves to RTK Query piece by piece. After each step the app can be released.' },
  ],
  practice: ['redux-tools', 'store', 'undo-history'],
  docs: ['https://redux.js.org/tutorials/quick-start', 'https://redux.js.org/tutorials/essentials/part-1-overview-concepts', 'https://redux.js.org/tutorials/essentials/part-2-app-structure', 'https://redux.js.org/tutorials/essentials/part-3-data-flow', 'https://redux.js.org/style-guide/'],
} satisfies ChapterBrief
