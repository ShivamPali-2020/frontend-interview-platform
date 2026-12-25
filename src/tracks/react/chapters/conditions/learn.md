# Conditional rendering

The same screen often looks different: signed in or not, sold out or available, loading or ready. React has no special syntax for this. You use the JavaScript that you already know: `if`, `? :` and `&&`.

## The concept

The screen is a **result** of the data. People write it as a small formula: `UI = f(data)`. If the data says "loading", the result is a loading text. If it says "no orders", the result is a friendly hint.

So you never think: "Now I hide this and show that." You think: "With this data, what should be on the screen?" A weather app works the same way. Nobody removes the sun and then adds a cloud. The forecast says "rain", and the picture follows from it.

## What you will learn

- How to show different things for different data
- When to use `if`, when `? :` and when `&&`
- Which four situations every list of data has
- What happens to a component that disappears

## In plain JavaScript

Here you switch parts of the page on and off, one by one.

```js run
const root = document.getElementById('root')
root.innerHTML = `
  <p id="loading">Loading your orders…</p>
  <p id="error" class="error" hidden>We could not load your orders.</p>
  <p id="orders" class="card" hidden>Paneer thali, Curd rice</p>
  <button id="again" hidden>Try again</button>`

const show = (id, on) => { document.getElementById(id).hidden = !on }

function onError() {
  show('loading', false)
  show('error', true)
  show('again', true)
}
function onSuccess() {
  show('loading', false)
  show('again', false)
  show('orders', true)
}

setTimeout(onError, 1000)
document.getElementById('again').onclick = () => {
  show('loading', true)
  setTimeout(onSuccess, 1000)
}
```

Wait for the error and press "Try again". The orders appear, and the error is still there. Each function describes a **step** from one picture to the next, so it must know everything that could be visible before. With four situations there are twelve possible steps between them, and each one can forget something.

## How React solves it

In React you describe each situation **completely**, and only once. You never say "hide this". For every render you return what should be there now. React compares it with what was there before, and removes the rest. What you do not return does not exist, so nothing can be left behind by accident.

For `false`, `null`, `undefined` and `true` React draws nothing. But they still keep their **place** in the tree. That is why the elements after a condition do not lose their state when something appears before them.

## Use `if` when whole branches differ

An early `return` is the most readable way when the results have little in common.

```tsx run
type Status = 'loading' | 'error' | 'ready'

function Orders({ status, orders }: { status: Status; orders: string[] }) {
  if (status === 'loading') return <p>Loading your orders…</p>
  if (status === 'error') return <p className="error">We could not load your orders.</p>
  if (orders.length === 0) return <p>No orders yet. Try the paneer thali.</p>
  return <ul>{orders.map((order) => <li key={order}>{order}</li>)}</ul>
}

export default function App() {
  return (
    <>
      <Orders status="loading" orders={[]} />
      <Orders status="error" orders={[]} />
      <Orders status="ready" orders={[]} />
      <Orders status="ready" orders={['Paneer thali', 'Curd rice']} />
    </>
  )
}
```

This little component shows a habit of senior developers. Data has **four** faces: loading, error, empty and ready. Most bug reports are about the first three.

To show nothing at all, return `null`.

## Use `? :` for a choice inside the markup

When only a small part differs, keep the shared markup and choose inside it. Read it as "if yes, then this, otherwise that".

```tsx
<button>{isOpen ? 'Close' : 'Open'}</button>
```

One `? :` is easy to read. Two inside each other are a puzzle. Then move the choice into a variable or into its own component.

## Use `&&` for "show it or nothing"

`A && B` gives `B` when `A` is true. When `A` is false, it gives `A`, and React shows nothing for `false`, `null`, `undefined` and `true`.

```tsx run
function Dish({ name, isNew, note }: { name: string; isNew: boolean; note?: string }) {
  return (
    <li>
      <b>{name}</b>
      {isNew && <span className="badge">New</span>}
      {note && <small>{note}</small>}
    </li>
  )
}

export default function App() {
  return (
    <ul>
      <Dish name="Paneer thali" isNew note="Contains nuts" />
      <Dish name="Curd rice" isNew={false} />
    </ul>
  )
}
```

## The trap: the left side must be a real yes or no

React hides `false`. It does **not** hide the number `0`, because zero is a value that people often want to see. If the left side is a number, `&&` can hand you that number.

So always put a comparison there: `count > 0 && …`, never `count && …`. Keep this in mind. The practice depends on it.

[picture]

## Hidden is not the same as removed

`{open && <Panel />}` removes the panel completely when `open` is false. Its typed text and other state are gone. That is often right, for example for a dialog that should start fresh.

If you want to hide something and keep its state, you have three choices: hide it with CSS, keep the state in the parent, or use React's `<Activity mode="hidden">`, which hides the content, keeps its state and stops its effects. Chapter [[activity]] compares all three.

## When it goes wrong

- **"Rendered fewer hooks than expected."** There is a `return` above one of your Hooks. Call all Hooks first, and then decide what to return.
- **An `if` inside the JSX is a syntax error.** Braces take expressions, not statements. Use `? :`, or decide above the `return`.
- **"No orders yet" flashes before the orders appear.** You checked the length while the data was still loading. Check the status first and the length last.
- **Typed text is gone after closing and opening a panel.** The panel was removed, and its state with it. Keep the state in the parent, or only hide the panel.

## Words to know

- **Conditional rendering**: returning different JSX for different data.
- **Early return**: leaving the function at the top for special cases.
- **Falsy**: values that count as "no", which are `false`, `0`, `''`, `null`, `undefined` and `NaN`.
- **Mount and unmount**: a component appears on the page, or is removed from it.

## Try it yourself

1. In the first React example, add a fifth status, `offline`, with its own text.
2. Show the number of orders above the list, with the right words: "1 order", but "2 orders".
3. In the second example, give `Dish` a prop `stock`. Show "Almost gone" if fewer than four are left. What should happen at zero?

## Recap

- `if` with an early return for very different results.
- `? :` for a choice between two pieces, `&&` for one piece or nothing.
- The left side of `&&` must be a boolean.
- Think of all four faces: loading, error, empty, ready.
- Removing a component also removes its state.
