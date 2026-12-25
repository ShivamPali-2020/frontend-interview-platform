# Reducers: all rules in one place

When many event handlers change the same state, the rules are scattered. To understand the cart, you must read them all. A **reducer** gathers the rules in one function, and the handlers only say what happened.

## The concept

A reducer separates **what happened** from **what it means**.

With `useState`, a handler gives an instruction: set the list to this. With a reducer, it only reports an event: a task was added. The reducer decides what that means for the state.

In a bank you do not go to the safe and move the money yourself. You fill in a slip, "withdraw 500", and the clerk applies the rules. The slip is an **action**, the clerk is the **reducer**, and handing over the slip is called **dispatch**.

## What you will learn

- How to collect all rules for one state in one function
- The difference between an instruction and an event
- When `useReducer` is better than `useState`, and when not
- Why this small pattern is also the heart of Redux

## In plain JavaScript

This time plain JavaScript can do almost everything. A reducer is an ordinary function, and you do not need React for it.

```js run
const root = document.getElementById('root')

function account(balance, action) {
  switch (action.type) {
    case 'paid_in':
      return balance + action.amount
    case 'paid_out':
      return action.amount > balance ? balance : balance - action.amount // the rule
  }
}

const day = [
  { type: 'paid_in', amount: 500 },
  { type: 'paid_out', amount: 120 },
  { type: 'paid_out', amount: 900 }, // too much
  { type: 'paid_in', amount: 50 },
]

let balance = 0
for (const action of day) {
  balance = account(balance, action)
  root.innerHTML += `<p class="card">${action.type} ${action.amount}: the balance is now ${balance}</p>`
}
```

Look at what you get for free. The whole day is a list of plain objects. You can save it, send it, replay it and test it, and you can explain each balance by the actions before it.

What is missing is the connection to the screen. After each action, somebody has to draw the page again.

## How React solves it

`useReducer` is this connection. `dispatch(action)` puts the action into a queue. During the next render React calls your reducer with the current state and the action, and your component gets the result.

`dispatch` is the same function in every render. You can pass it down or put it into a context without causing extra renders. And a small secret: inside React, `useState` is itself a reducer with a single rule, "replace the old value with the new one".

[picture]

## The reducer: old state and action in, new state out

```tsx run
import { useReducer } from 'react'

type State = { step: number; address: string }
type Action =
  | { type: 'address_changed'; address: string }
  | { type: 'next_pressed' }
  | { type: 'back_pressed' }

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'address_changed':
      return { ...state, address: action.address }
    case 'next_pressed':
      if (state.address === '') return state // the rule lives here
      return { ...state, step: state.step + 1 }
    case 'back_pressed':
      return { ...state, step: Math.max(1, state.step - 1) }
  }
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, { step: 1, address: '' })
  return (
    <div className="card">
      <h3>Step {state.step}</h3>
      <label>
        Address
        <input value={state.address} onChange={(e) => dispatch({ type: 'address_changed', address: e.target.value })} />
      </label>
      <div className="row">
        <button className="quiet" onClick={() => dispatch({ type: 'back_pressed' })}>Back</button>
        <button onClick={() => dispatch({ type: 'next_pressed' })}>Next</button>
      </div>
    </div>
  )
}
```

`useReducer` takes the reducer and the first state. It returns the current state and `dispatch`. Press "Next" without an address: nothing happens, and no button had to know why.

The name comes from the array method `reduce`. It takes many values and folds them into one result. A reducer takes many actions over time and folds them into one state.

## Rules for a good reducer

- **Pure.** No requests, no timers, no random ids. Calculate and return. React may call it twice.
- **Never change the old state.** Return a new object, as in chapter [[immutable]].
- **One action for one thing that a person did.** "Form reset" is one action, not five `set_field`.
- **Return the same state** when nothing changes. React then has nothing to update.

## Name actions after events

`{ type: 'coupon_applied', code }` tells a story. `{ type: 'set_total', total }` does not. It moves the calculation back into the handler, and you have gained nothing.

A good test: read the list of actions aloud. It should sound like a log of what the person did.

## Impossible states with types

In TypeScript, write the actions as a **union**, as in the example. Then the editor knows which fields belong to which action. A typing mistake in a `type` becomes an error, and so does a forgotten `case`.

## `useState` or `useReducer`?

- **Code size:** `useState` is shorter for simple state. A reducer pays off when many handlers change the state in similar ways.
- **Debugging:** in a reducer you can log every action in one place and see why the state is what it is.
- **Testing:** a reducer is an ordinary function. You can test it without React.

You can mix both in one component. It is a matter of taste, not of right and wrong.

## When it goes wrong

- **Some fields are suddenly `undefined`.** A case returned only a part: `return { step: 2 }`. A reducer returns the **whole** state: `{ ...state, step: 2 }`.
- **The whole state is `undefined`.** An action type was misspelled, and no case matched. Add a `default` that throws an error, or use a TypeScript union.
- **Each click adds two in development.** The reducer mutates the state. Strict Mode calls it twice to show you.
- **The state is old right after `dispatch`.** It is the same as in chapter [[snapshots]]. The new state comes with the next render.

## Words to know

- **Reducer**: a function from the old state and an action to the new state.
- **Action**: a plain object that says what happened.
- **Dispatch**: sending an action to the reducer.
- **State machine**: a design in which each state allows only certain actions. A reducer is a simple way to write one.

## Try it yourself

1. In the React example, add a button "Start again" that goes to step 1 and empties the address. Use one action, not two.
2. Make sure that nobody gets beyond step 3. Change only the reducer.
3. Write `console.log(action)` as the first line of the reducer and use the form. One line gives you a full history.

## Recap

- A reducer is `(state, action) => newState`.
- Handlers report what happened, the reducer knows the rules.
- It is pure, and it never changes the old state.
- Use it when the same state is changed in many places.
