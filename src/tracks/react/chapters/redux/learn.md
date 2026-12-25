# Redux Toolkit: every change has a name

Redux is older than Hooks and still runs in a great many companies. You will meet it at work, and you will meet it in interviews. What people disliked about it was the typing, not the idea. **Redux Toolkit** removed the typing. The idea is still one of the best in frontend.

## The concept

A shop has two ways to keep track of its money. In the first, everybody opens the drawer and takes or adds something. In the evening the amount is wrong, and nobody knows why. In the second there is a **cash book**. Nobody changes the amount. Everybody writes a line: "9:14, sold two lunches, ₹380". The amount follows from the lines.

Redux is the cash book.

- The state of the app is in one place, the **store**.
- Nobody changes it directly. You write down what happened: an **action**.
- One function works out the new state from the old one and the action: the **reducer**.

You know the reducer from chapter [[reducer]]. Redux is the same idea for the whole app, with a book that you can read.

## What you will learn

- How data flows through Redux, and what each part does
- How to write a slice with Redux Toolkit
- Why you may suddenly write `push`
- How to use it with TypeScript, and in which folders it lives
- When to choose Redux, and how to read older Redux code

## In plain JavaScript

```js run
const root = document.getElementById('root')
root.innerHTML = '<h2></h2><div class="row"><button>Add a lunch</button><button>20% discount</button><button class="quiet">One step back</button></div><ol></ol>'
const [add, discount, back] = root.querySelectorAll('button')

const start = { lunches: 0, bill: 0 }

function reducer(state, action) {
  switch (action.type) {
    case 'lunchAdded': return { lunches: state.lunches + 1, bill: state.bill + 190 }
    case 'discountGiven': return { ...state, bill: Math.round(state.bill * 0.8) }
    default: return state
  }
}

let book = [] // every action, in order

function draw() {
  const state = book.reduce(reducer, start)
  root.querySelector('h2').textContent = `${state.lunches} lunches, ₹${state.bill}`
  root.querySelector('ol').innerHTML = book.map((action) => `<li>${action.type}</li>`).join('')
}
function dispatch(action) {
  book.push(action)
  draw()
}

add.onclick = () => dispatch({ type: 'lunchAdded' })
discount.onclick = () => dispatch({ type: 'discountGiven' })
back.onclick = () => { book.pop(); draw() }
draw()
```

Look at the line with `book.reduce`. The state is calculated from the list of everything that has happened. That is where the name "reducer" comes from. And because a reducer is pure, you can go back in time, or send the list to a colleague who then sees exactly your bug.

Real Redux keeps the current state and does not calculate from the beginning each time. But this is the promise behind it: **the same actions always lead to the same state.**

## How Redux Toolkit solves it

The idea needs a lot of care by hand: copy every object, invent names for actions, write a function for each, connect the parts. Redux Toolkit does this for you. It is the official way to write Redux today.

| By hand | With Redux Toolkit |
| --- | --- |
| names of actions as constants | come from the name of the slice and the reducer |
| a function that creates each action | created by `createSlice` |
| copy objects on every level | write as if you changed them, Immer makes the copy |
| connect reducers, middleware and DevTools | `configureStore` |

The picture follows one click through the whole circle. It always runs in the same direction.

[picture]

## Your first slice

A **slice** is the part of the state for one topic, together with everything that can happen to it.

```tsx run
import { configureStore, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { Provider, useDispatch, useSelector } from 'react-redux'

const cartSlice = createSlice({
  name: 'cart',
  initialState: { dishes: [] as string[], discount: 0 },
  reducers: {
    dishAdded(state, action: PayloadAction<string>) {
      state.dishes.push(action.payload)
    },
    discountGiven(state, action: PayloadAction<number>) {
      state.discount = action.payload
    },
  },
})
const { dishAdded, discountGiven } = cartSlice.actions

const store = configureStore({ reducer: { cart: cartSlice.reducer } })
type RootState = ReturnType<typeof store.getState>

function Cart() {
  const count = useSelector((state: RootState) => state.cart.dishes.length)
  const discount = useSelector((state: RootState) => state.cart.discount)
  return <h2>{count} dishes, {discount}% discount</h2>
}

function Buttons() {
  const dispatch = useDispatch()
  console.log(dishAdded('Paneer thali')) // an action is only an object
  return (
    <div className="row">
      <button onClick={() => dispatch(dishAdded('Paneer thali'))}>Add a dish</button>
      <button className="quiet" onClick={() => dispatch(discountGiven(20))}>Give 20%</button>
    </div>
  )
}

export default function App() {
  return <Provider store={store}><Cart /><Buttons /></Provider>
}
```

- **`createSlice`** takes a name, a first state and the reducers. It gives you the reducer and one **action creator** for each function.
- An action is only an object: `{ type: 'cart/dishAdded', payload: 'Paneer thali' }`. The **payload** is what you pass in.
- **`useSelector`** reads a part. As with Zustand, the component renders only if this part has changed.
- **`useDispatch`** gives you `dispatch`, the only way to change anything.

## Why `push` is allowed here

In chapter [[immutable]] you learned never to change state. Here is `state.dishes.push(…)`. How does that fit together?

`state` is not the real state. It is a **draft** from a library called Immer. Immer notes what you do to the draft, and builds a new object from it. Everything that you did not touch stays the same object.

This works only inside `createSlice` and `createReducer`. And you must choose: either change the draft, **or** return something new. The short form `(state) => state.dishes.push('…')` does both, because `push` returns a number. That is an error, so use curly braces.

## Actions are events

Name an action after what happened, not after what should be set: `orderPlaced`, not `setDishes`. That sounds like a detail, and it is the core of Redux. Because an event can matter to several parts:

```tsx run
import { configureStore, createAction, createSlice } from '@reduxjs/toolkit'
import { Provider, useDispatch, useSelector } from 'react-redux'

const orderPlaced = createAction<{ price: number }>('orders/orderPlaced')

const cart = createSlice({
  name: 'cart',
  initialState: { dishes: ['Paneer thali', 'Idli sambar'] },
  reducers: {},
  extraReducers: (builder) => builder.addCase(orderPlaced, (state) => { state.dishes = [] }),
})
const points = createSlice({
  name: 'points',
  initialState: { total: 0 },
  reducers: {},
  extraReducers: (builder) => builder.addCase(orderPlaced, (state, action) => { state.total += action.payload.price / 10 }),
})

const store = configureStore({ reducer: { cart: cart.reducer, points: points.reducer } })
type RootState = ReturnType<typeof store.getState>

function Shop() {
  const dishes = useSelector((s: RootState) => s.cart.dishes)
  const total = useSelector((s: RootState) => s.points.total)
  const dispatch = useDispatch()
  return (
    <>
      <p className="card">Cart: {dishes.join(', ') || 'empty'}</p>
      <p className="card">Points: {total}</p>
      <button onClick={() => dispatch(orderPlaced({ price: 310 }))}>Place the order</button>
    </>
  )
}

export default function App() {
  return <Provider store={store}><Shop /></Provider>
}
```

One event, two answers. The cart empties itself, the points grow, and neither knows the other. The button knows only that an order was placed. **`extraReducers`** is the place where a slice listens to actions that it did not create.

## Types and folders

Types come from the store, so you never write them twice. Create typed Hooks once, and use only these.

```tsx
// app/store.ts
export const store = configureStore({ reducer: { cart: cartReducer, points: pointsReducer } })
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

// app/hooks.ts
export const useAppSelector = useSelector.withTypes<RootState>()
export const useAppDispatch = useDispatch.withTypes<AppDispatch>()

// features/cart/cartSlice.ts: state, reducers and selectors of one topic in one file
export const selectCartCount = (state: RootState) => state.cart.dishes.length
```

The official style guide recommends exactly this: one folder for each feature, and one file for the logic of a slice. **Selectors** stand next to the reducer, because both know the shape of the state.

## The book is open: DevTools and middleware

`configureStore` connects the Redux DevTools of the browser. There you see each action, the state before and after it, and you can jump back. For a bug that nobody can explain, this is the strongest argument for Redux.

Between `dispatch` and the reducer is the **middleware**. It sees every action, and can log it, measure it or wait for something. Two middlewares are there from the start during development. They warn you if someone changes state directly, or puts something into it that cannot be saved as text.

## Redux or Zustand?

| | Redux Toolkit | Zustand |
| --- | --- | --- |
| A change is | an event with a name | a function call |
| Several parts react to one event | built in | you write it yourself |
| Order in a large team | comes with the library | you agree on it |
| History of changes | complete, with DevTools | with a middleware |
| Amount of code | more | very little |

Choose Redux if many people work on many connected rules. Choose Zustand for a few shared values. And ask first whether it is state of the server. For that, neither is the first choice, as chapter [[redux-async]] shows.

## Reading older code

In older projects you will find constants such as `ADD_TODO`, a large `switch`, three dots everywhere, and `connect(mapStateToProps)(Component)` instead of Hooks. The circle is the same. Move one reducer at a time into a slice. Old and new reducers work side by side in one store.

## When it goes wrong

- **You dispatch, and nothing happens.** No reducer knows this action. Often the type was written by hand, or the slice is missing in `configureStore`. An unknown action is not an error in Redux, so it is silent.
- **"could not find react-redux context value."** There is no `<Provider store={store}>` above the component.
- **"An immer producer returned a new value and modified its draft."** A reducer without curly braces. Add them.
- **"A non-serializable value was detected."** There is a `Date`, a `Map` or a function in an action or in the state. Store plain data, such as `date.toISOString()`.

## Words to know

- **Action**: an object that says what happened, with a `type` and a `payload`.
- **Reducer**: a pure function from the old state and an action to the new state.
- **Dispatch**: hand an action to the store.
- **Slice**: the state, the reducers and the actions of one topic.
- **Immer**: the library that turns changes to a draft into a new object.
- **Middleware**: code between `dispatch` and the reducer.

## Try it yourself

1. In the plain JavaScript example, add an action `lunchRemoved`. What does "One step back" do after it? Why did you not have to change anything for that?
2. In the first React example, write a reducer without curly braces that uses `push`, and read the error.
3. In the last example, add a third slice that counts the orders. How many of the existing lines did you change?

## Recap

- State changes only through actions. An action says what happened.
- The reducer is pure: same actions, same state.
- `createSlice` writes the names, the creators and the copies for you.
- One event, many listeners. That is the strength of Redux.
