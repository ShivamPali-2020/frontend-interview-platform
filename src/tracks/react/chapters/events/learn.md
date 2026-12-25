# Events and state

So far the screen only displayed things. Now it should react to people. You need two parts: an **event handler** that runs when something happens, and **state**, the memory of a component.

## The concept

**State** is the memory of a component: what it must remember because a person can change it. Is the panel open? What is in the search field? How many lunches are in the cart?

Events and state work in a circle, and it always turns in the same direction. Something happens, the handler changes the **state**, React renders, and the screen shows the new state. The handler never touches the screen itself. Think of a stadium. When a goal is scored, the referee does not climb up to change the digits. The new score is reported, and the scoreboard follows.

## What you will learn

- How to react to clicks, typing and other events
- Why an ordinary variable is not enough
- What happens between a click and the new screen
- The rules of Hooks, and the reason behind them

## In plain JavaScript

```js run
const root = document.getElementById('root')
let count = 0

root.innerHTML = `
  <header><h2>Dabba</h2><span id="badge" class="badge">0 lunches</span></header>
  <button id="add">Add a lunch</button> <button id="clear" class="quiet">Clear</button>
  <p id="text">Your cart is empty.</p>`
const find = (id) => document.getElementById(id)

find('add').addEventListener('click', () => {
  count++
  find('badge').textContent = `${count} lunches`
  find('text').textContent = `${count} lunches are in your cart.`
})
find('clear').addEventListener('click', () => {
  count = 0
  find('text').textContent = 'Your cart is empty.'
})
```

Add two lunches and then clear the cart. The text says "empty", and the badge still says 2. The variable is right, but one line was forgotten.

Here every handler must know **every place** that shows the number. Three handlers and four places are twelve lines that nobody may forget. That is the real reason why large apps in plain JavaScript are hard. No feature is missing. There is just too much to remember.

## How React solves it

In React a handler changes only the state. React then calls the component, and every place that shows the number is made from the new value. Nobody updates the places one by one, so nobody can forget one.

| | Plain JavaScript | React |
| --- | --- | --- |
| The truth is | in a variable **and** on the page | only in the state |
| A handler | changes data and repairs the page | changes the state |
| One more place shows the number | change every handler | write `{count}` there |
| Listeners | add and remove them yourself | React does it |

A detail that interviewers like: React does not put a listener on every button. It listens once at the root of the app for each kind of event, and finds out which component was hit. This is called **event delegation**.

The `event` that your handler receives comes from React as well. It is a **synthetic event**: it has the properties and methods that you know from the browser, and it carries the original in `event.nativeEvent`.

## Pass a function, do not call it

An event handler is a function that you give to an element. React calls it later, when the click happens.

```tsx run
export default function App() {
  function handleOrder() {
    console.log('Order sent')
  }
  return (
    <div className="row">
      <button onClick={handleOrder}>Order</button>
      <button onClick={() => console.log('Two lunches')}>Order two</button>
    </div>
  )
}
```

Click the buttons and watch the console below the preview. Now change the first one to `onClick={handleOrder()}`. The message appears without any click, because `()` calls the function during rendering.

It is the difference between giving somebody your phone number and calling them now.

## Events travel upwards

When you click a button inside a card, the card hears the click as well. This is called **bubbling**. `event.stopPropagation()` stops it on its way up. Before that, each event travels down from the top. If a parent must hear it first, use `onClickCapture`.

`event.preventDefault()` is something else. It stops what the **browser** would do by itself, such as reloading the page when a form is submitted.

## Your own components can have events

`Button` below does not know what "order" means. It only reports the press. By convention such props start with `on`, and the functions with `handle`.

```tsx
function OrderButton({ onOrder }: { onOrder: () => void }) {
  return <button onClick={onOrder}>Order</button>
}
```

## Why an ordinary variable is not enough

A component is a function. To show something new, React must call it again. An ordinary variable has two problems here:

- It **does not survive**. The next call starts from the beginning.
- It **tells nobody**. React does not notice that you changed it.

You need something that survives between calls and also asks React for a new one. That is state.

## `useState` is the memory of a component

```tsx run
import { useState } from 'react'

export default function App() {
  const [open, setOpen] = useState(false)
  return (
    <div className="card">
      <h3>Paneer thali</h3>
      <button className="quiet" onClick={() => setOpen(!open)}>
        {open ? 'Hide' : 'Show'} ingredients
      </button>
      {open && <p>Paneer, rice, dal, two rotis and a pickle.</p>}
    </div>
  )
}
```

`useState(false)` gives you a pair: the current value and a function to change it. `false` is only used the first time.

Here is what happens on a click:

- `setOpen(true)` tells React: remember `true`, and call this component again.
- React calls `App()`. This time `useState` answers `true`.
- The function returns different JSX, and React updates the page.

The picture compares the two ways to remember a number.

[picture]

## State is private

Render a component twice and each copy has its own state. The parent cannot see or change it.

```tsx run
import { useState } from 'react'

function Heart({ dish }: { dish: string }) {
  const [liked, setLiked] = useState(false)
  return (
    <button aria-pressed={liked} onClick={() => setLiked(!liked)}>
      {liked ? '♥' : '♡'} {dish}
    </button>
  )
}

export default function App() {
  return (
    <div className="row">
      <Heart dish="Paneer thali" />
      <Heart dish="Curd rice" />
    </div>
  )
}
```

## Hooks go at the top

Functions that start with `use` are **Hooks**. Call them only at the top level of a component or of another Hook, never in a condition, a loop or an event handler.

The reason is simple: React has no names for your states. It finds them by the order of the calls, "first state, second state". A Hook inside an `if` would shift the order.

There is one exception. `use`, which reads a promise or a context, may stand in an `if` or a loop. You meet it in chapter [[suspense]].

## When it goes wrong

- **"Too many re-renders."** You called the setter while rendering: `onClick={setOpen(true)}`. Pass a function: `onClick={() => setOpen(true)}`.
- **A click reloads the page.** A `<button>` inside a `<form>` submits it. Write `type="button"`, or call `event.preventDefault()` in the submit handler.
- **"Invalid hook call."** You called a Hook in an event handler, in a class, or outside of a component.
- **"Rendered more hooks than during the previous render."** A Hook stands inside an `if`, so the number of Hooks changes.

## Words to know

- **State**: data that a component remembers between renders.
- **Event handler**: the function that runs when something happens.
- **Hook**: a function starting with `use` that connects a component to React.
- **Re-render**: React calls the component again to get new JSX.
- **Bubbling**: an event travels from the element up to its parents.
- **Event delegation**: one listener at the top instead of many below.
- **Synthetic event**: the event object of React. It wraps the one of the browser.

## Try it yourself

1. Write the plain JavaScript example from above in React. How many lines of your handlers mention the badge?
2. In the example with the ingredients, add a button "I like it" with its own state.
3. In the last example, try to show the number of liked dishes above the hearts. Why is it difficult? Chapter [[lifting]] has the answer.

## Recap

- Pass handlers, `onClick={save}`, do not call them, `onClick={save()}`.
- A local variable neither survives nor causes a render. State does both.
- Setting state asks React to call the component again.
- Every copy of a component has its own state.
- Call Hooks at the top level only.
