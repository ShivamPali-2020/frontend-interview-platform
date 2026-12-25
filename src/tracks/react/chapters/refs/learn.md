# Refs: memory without a render

Sometimes a component must remember something that is not on the screen, such as the id of a timer. And sometimes you must talk to a real element of the page, for example to put the cursor in a field. Both are jobs for a **ref**.

## The concept

A component has two kinds of memory. **State** is public: the screen depends on it, so every change causes a render. A **ref** is private: only your code reads it, and React does not watch it.

The most common thing in this private memory is a **real element of the page**. JSX describes what should be there. But a few things are commands and cannot be described: "put the cursor here", "scroll to this", "how wide is it?" For those you need the element itself.

## What you will learn

- How to remember something without a render
- How to reach a real element of the page
- Why you should not read refs while rendering
- How your own components can offer a ref

## In plain JavaScript

```js run
const root = document.getElementById('root')
root.innerHTML = '<p><input id="search" placeholder="Search"></p><button>Focus the search</button>'

const search = document.getElementById('search') // found once, kept for ever
root.querySelector('button').onclick = () => {
  search.focus()
  console.log('Is this field still on the page?', search.isConnected)
}

// After four seconds another part of the app draws this area again.
setTimeout(() => {
  root.querySelector('p').innerHTML = '<input id="search" placeholder="Search, drawn again">'
}, 4000)
```

Press the button before and after the four seconds. Afterwards it does nothing, because your variable still holds the old field, which is not on the page any more. Ids also have to be unique. With two search fields on one page, `getElementById` always finds the first.

## How React solves it

You do not search. You put a ref on the element, and React fills it: with the node when the element is created, and with `null` when it is removed. Each copy of a component has its own ref, so two search fields never get in each other's way.

The same object also works as a small private memory for anything else, because React keeps it from render to render.

## A ref is a pocket

`useRef(0)` gives you an object, `{ current: 0 }`. React keeps the same object for all renders. You may read and change `current` whenever you like, and React does not notice.

State is a notice board: when it changes, everybody looks. A ref is your pocket: you can always put something in, and nobody turns around.

```tsx run
import { useRef, useState } from 'react'

export default function App() {
  const [shown, setShown] = useState(0)
  const pocket = useRef(0)

  function countInPocket() {
    pocket.current++
    console.log('In the pocket:', pocket.current)
  }

  return (
    <>
      <h2>On the board: {shown}</h2>
      <div className="row">
        <button className="quiet" onClick={countInPocket}>Count in the ref</button>
        <button onClick={() => setShown(pocket.current)}>Show it (sets state)</button>
      </div>
    </>
  )
}
```

Press the first button a few times. The console counts, the page does not move.

## State, ref or variable?

| | Survives a render | Causes a render | Use it for |
| --- | --- | --- | --- |
| `let` in the component | no | no | a step in a calculation |
| `useRef` | yes | no | timers, elements, last values |
| `useState` | yes | yes | everything on the screen |

An ordinary variable is created again in each render. That is the classic mistake with timers: the render that wants to stop the timer has never heard of its id.

[picture]

## Do not touch refs while rendering

Read and write `ref.current` in event handlers and effects, not in the body of the component. React does not know when a ref changes, so a page that depends on one can show an old value. If you want to read it for the JSX, it should have been state.

One exception is allowed: creating something once, with `if (ref.current === null) ref.current = new Player()`.

## A ref to an element

Pass the ref to an element, and React puts the real DOM node into it.

```tsx run
import { useRef } from 'react'

export default function App() {
  const search = useRef<HTMLInputElement>(null)
  const last = useRef<HTMLLIElement>(null)
  return (
    <>
      <div className="row">
        <button onClick={() => search.current?.focus()}>Go to the search</button>
        <button className="quiet" onClick={() => last.current?.scrollIntoView({ behavior: 'smooth' })}>Go to the last dish</button>
      </div>
      <label>Search <input ref={search} /></label>
      <ul>
        {Array.from({ length: 12 }, (_, i) => (
          <li key={i} ref={i === 11 ? last : undefined}>Dish {i + 1}</li>
        ))}
      </ul>
    </>
  )
}
```

React fills the ref when it updates the page. So it is `null` during the first render, and ready in handlers and effects.

Good reasons for this are focus, scrolling, measuring, and libraries that need a node. If something must be measured before anybody sees it, chapter [[layout-effects]] shows how. Do **not** use it to change text or remove elements. React manages those, and you would be working against it.

## A function as a ref

`ref` also accepts a function. React calls it with the node when the element appears. It may return a cleanup, like an effect. That is useful when an element comes and goes, or when you have a list and do not know how many refs you need.

```tsx
<input ref={(node) => { node?.focus() }} />
```

## Refs to your own components

A component receives `ref` like any other prop and decides what to do with it: `function Field({ ref }) { return <input ref={ref} /> }`. Before React 19 you needed `forwardRef` for this, and you will still see it in older code.

If you want to allow only a few commands, such as `focus`, and not hand out the whole node, use `useImperativeHandle`.

And if you want to reach a **group** of components without changing them, give the ref to a `<Fragment>`. This works since version 19.3. `group.current.focus()` puts the cursor into the first field inside, and `observeUsing(observer)` watches all of them. The short form `<>` cannot take a ref.

## When it goes wrong

- **"Cannot read properties of null (reading 'focus')."** The element is not on the page yet, or it stands inside a condition. Read the ref in a handler or an effect, not while rendering.
- **The number on the screen stands still.** You count in a ref. What is shown must be state.
- **"Failed to execute 'removeChild' on 'Node'."** Your code, a library or a browser extension changed elements that React manages. Only touch elements that React leaves empty.
- **Your own component does not accept a `ref`.** Since React 19 it is an ordinary prop, and you must pass it on. Before that you need `forwardRef`.

## Words to know

- **Ref**: an object with a field `current` that survives renders.
- **DOM node**: the real element in the browser.
- **Callback ref**: a function that React calls with the node.
- **Imperative**: giving commands, such as `focus()`. It is the opposite of declarative.
- **`useImperativeHandle`**: offers the parent only a few chosen commands.

## Try it yourself

1. In the second React example, add a button "Clear" that empties the search field and puts the cursor back into it.
2. Show the width of a card after a click, with `getBoundingClientRect()`. Which value is a ref, and which one is state?
3. Count how often a component renders. Raise a ref in an effect without a dependency list, and log it.

## Recap

- A ref remembers without rendering.
- Shown on the screen: state. Not shown: ref.
- Do not read or write refs during rendering.
- With DOM refs, focus, scroll and measure, but do not change what React manages.
