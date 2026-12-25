import type { ChapterBrief } from '@/kinds/chapters'

export default {
  part: 2,
  order: 11,
  title: 'Eleven ways to change a cart',
  setting: 'A customer clears the cart. Dabba now owes them fifty rupees.',
  minutes: 14,
  concepts: ['useReducer', 'Actions', 'Rules in one place'],
  story: [
    'The cart has become popular with product people. Add, remove, plus, minus, coupon, gift note, clear, repeat last order. Eleven handlers, each calling two or three setters.',
    'Today a customer applies a coupon, changes their mind, and presses "Clear". The items go. The coupon stays. The total is minus fifty.',
    'You find the bug in a minute. Then you read the other ten handlers, one by one, to see who else forgot something. That takes the afternoon.',
  ],
  observe: [
    'Add a rajma chawal and apply the coupon.',
    'Press "Clear" and read the total.',
    'Count the setters in each handler. Which rule is written nowhere?',
  ],
  predict: {
    question: 'What is the real problem here?',
    options: [
      'React updates the states in the wrong order.',
      'The rules of the cart are spread over all the handlers that use it.',
      'There should be a single state object instead of two states.',
    ],
    answer: 1,
    why: 'One object would help a little, but a handler could still forget to reset the coupon. The rule "an empty cart has no coupon" must be written once, in a place that every change passes through.',
  },
  discovery: [
    'A reducer is that place. It is a plain function: the current state and what happened go in, and the next state comes out.',
    { code: `function cartReducer(cart: Cart, action: Action): Cart {\n  switch (action.type) {\n    case 'added':   return { ...cart, items: [...cart.items, action.dish] }\n    case 'cleared': return { items: [], coupon: 0 }\n    …\n  }\n}\n\nconst [cart, dispatch] = useReducer(cartReducer, { items: [], coupon: 0 })` },
    'Think of a bank. You do not walk into the vault and change numbers. You hand in a slip, "deposit, 500", and the clerk applies the rules. The slips are actions, and the clerk is the reducer.',
    'Components now say what happened and not what to change: `dispatch({ type: \'cleared\' })`. Name actions like events, in the past: `added`, `removed`, `couponApplied`.',
    'A reducer is pure, like rendering. No requests, no random numbers, no changes to the old state. In return you can test every rule of the cart without a browser.',
  ],
  visual: {
    kind: 'steps',
    lanes: ['Component says', 'Reducer applies the rules', 'Next state'],
    frames: [
      { note: 'The cart is empty.', at: [[], [], ['items: 0, coupon: 0']] },
      { note: 'The component reports what happened. It does not know how a cart works.', at: [['added: rajma'], ['one item more'], ['items: 1, coupon: 0']] },
      { note: 'The coupon goes the same way.', at: [['couponApplied: 50'], ['coupon only if items exist'], ['items: 1, coupon: 50']] },
      { note: '"Clear" passes the clerk too, and the rule about empty carts is applied for everybody.', at: [['cleared'], ['+empty cart, no coupon'], ['+items: 0, coupon: 0 again']] },
    ],
  },
  challenge: 'Move the cart into a reducer with the actions `added`, `couponApplied` and `cleared`. After "Clear" the total must be ₹0, and a coupon on an empty cart must do nothing.',
  fix: [
    'All rules now stand together in `cartReducer`, above the component. The component became boring, which is what you want from a component.',
    'TypeScript helps as well. `Action` is a union, so `dispatch({ type: \'clear\' })` does not compile, and each action has exactly the data it needs.',
  ],
  twist: {
    story: 'The kitchen wants to know when a cart is cleared, for statistics. A teammate puts the `fetch` into the `cleared` case of the reducer. In development, the kitchen receives everything twice. Why?',
    answer: [
      'Strict Mode calls reducers twice in development, because they should be pure. The request showed that this one is not.',
      'Side effects belong in the event handler: `dispatch({ type: \'cleared\' })`, and then `report(\'cleared\')` on the next line. The reducer only calculates.',
    ],
  },
  practices: {
    do: [
      'Name actions after what the person did.',
      'One action per interaction, even if it changes five fields.',
      'Keep the reducer outside the component, and test it like any function.',
    ],
    avoid: [
      'Actions such as `setItems` or `setCoupon`. That is `useState` with more typing.',
      'Requests, timers, `Date.now()` or random ids inside the reducer. Pass them in with the action.',
      'A reducer for one boolean.',
    ],
  },
  review: [
    '`useState` is shorter to write. A reducer is shorter to read once several handlers change the same state in related ways. Switch when you see that, not before.',
    '`dispatch` never changes its identity. You can pass it down or put it in context without causing renders.',
    'A log of actions is a history of what happened. Undo, debugging and Redux are built on that.',
  ],
  questions: [
    { level: 'Core', q: 'When do you choose `useReducer` over `useState`?', a: 'When several handlers change the same state, when one interaction changes several fields, or when the next state follows rules. The rules are then in one pure function that I can test. For simple independent values I stay with `useState`.' },
    { level: 'Core', q: 'What are the rules for a reducer?', a: 'It is pure: it calculates the next state from the current state and the action, does not mutate the old state, and has no side effects. React may call it twice in development to check that.' },
    { level: 'Senior', q: 'Why should actions describe events and not setters?', a: '`checkoutFailed` tells what happened, and the reducer decides which five fields change. With `setLoading` and `setError` the rules move back into the components, and can be applied halfway. Event names also give a readable log.' },
    { level: 'Senior', q: 'How is `useReducer` different from Redux?', a: '`useReducer` is local to one component. Redux has one store outside React, selectors so that components render only when their part changes, middleware for async work, and DevTools. With `useReducer` plus context every consumer renders on each change.' },
    { level: 'Senior', q: 'Where do you put async work when you use `useReducer`?', a: 'In the event handler or an effect, around the reducer. I dispatch `submitted`, await the request, then dispatch `succeeded` or `failed`. The reducer handles only facts, and it can ignore a late answer because the action carries a request id.' },
  ],
  practice: ['store', 'redux-tools', 'undo-history', 'react-form-builder'],
  docs: ['learn/extracting-state-logic-into-a-reducer', 'reference/react/useReducer'],
} satisfies ChapterBrief
