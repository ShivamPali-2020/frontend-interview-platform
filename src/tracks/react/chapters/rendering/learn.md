# Render and commit

"React is slow" usually means "too much is rendered". Before you fix speed, you must know what rendering is, what starts it, and how far it spreads. Then the best fixes are often just moving a line of code.

## The concept

**Rendering** means: React calls your function to find out what the screen should look like. That is all. It is a calculation, not painting. The result may be the same as before, and then nothing on the page changes.

Many people hear "re-render" and think: "The page is built again." This misunderstanding leads to hours of useless optimisation. So let us look at what really happens.

## What you will learn

- The three steps from a change to pixels
- What makes a component render, and what does not
- How to keep renders small with structure alone
- How to measure instead of guessing

## In plain JavaScript

```js run
const root = document.getElementById('root')
root.innerHTML = '<button>Add a lunch</button> <b>0</b>'
const number = root.querySelector('b')
let lunches = 0

root.querySelector('button').onclick = () => {
  number.textContent = ++lunches // one element, no comparison
}
```

In plain JavaScript there is no rendering. You change exactly the one element you mean. Nothing is faster than that, and this whole chapter would not exist. You pay in another place: for every change, you must know which elements are affected.

## How React solves it

React offers a different deal. It calculates **more than necessary**, and in return you never have to say what changed. The deal is good, because calculating descriptions is cheap. What is slow in a browser is layout and painting, and React touches the page only where something is really different.

Other libraries chose another deal. Signals, as in Solid or Svelte, remember which value is used where, and update only that place. React follows the **tree**, not the data. That is why a change spreads to everything below it, and why structure matters so much here.

## Three steps, like in a restaurant

- **Trigger:** a guest orders. The first render, or a state that was set.
- **Render:** the kitchen cooks. React calls your components to find out what the page should look like.
- **Commit:** the waiter brings the plate. React changes the DOM, but only where something is different.

So rendering does **not** mean changing the page. A component can render, give the same result, and the DOM stays untouched.

## How far a render spreads

When a component sets state, React calls it again, **and everything inside it**, all the way down. It does not check first whether the props of the children changed.

```tsx run
import { useState } from 'react'

function Header() {
  console.log('  Header rendered')
  return <h2>Dabba</h2>
}

function Counter() {
  const [n, setN] = useState(0)
  console.log('  Counter rendered')
  return <button onClick={() => setN(n + 1)}>Only me: {n}</button>
}

export default function App() {
  const [n, setN] = useState(0)
  console.log('App rendered')
  return (
    <>
      <Header />
      <div className="row">
        <button className="quiet" onClick={() => setN(n + 1)}>Everything: {n}</button>
        <Counter />
      </div>
    </>
  )
}
```

Press both buttons and compare the console. State in `App` renders all three. State in `Counter` renders only `Counter`.

## Extra renders are often harmless

Calling a small function costs almost nothing. A render becomes a problem when the component does heavy work, when there are thousands of them, or when it happens on every letter.

So **measure first**. The Profiler in the React Developer Tools shows what rendered, how long it took and why. Test with a production build too, because development is slower. Chapter [[profiling]] shows how to read the numbers, and chapter [[long-lists]] deals with thousands of rows.

## Fix 1: move the state down

Keep state as close as possible to where it is used. If only the search field needs the text, the text should live in a `SearchField` component, not in the page. The rest of the page then has nothing to do with it.

[picture]

## Fix 2: pass the slow part as children

Sometimes the state must wrap other content, for example a panel that can change its colour. Then pass the content in as `children`.

```tsx run
import { useState, type ReactNode } from 'react'

function Panel({ children }: { children: ReactNode }) {
  const [warm, setWarm] = useState(true)
  console.log('Panel rendered')
  return (
    <div className="card" style={{ background: warm ? '#fff7ed' : '#eff6ff' }}>
      <button onClick={() => setWarm(!warm)}>Change the colour</button>
      {children}
    </div>
  )
}

function SlowReport() {
  console.log('SlowReport rendered')
  return <p>Imagine a large report here.</p>
}

export default function App() {
  return <Panel><SlowReport /></Panel>
}
```

Change the colour: `SlowReport` stays silent, although it stands inside the panel. Why? `App` created the element `<SlowReport />`, and `App` did not render again. `Panel` receives the very same `children` object as before. React sees the same element and skips it.

## What does not start a render

- Changing an ordinary variable or a ref.
- Setting state to the value it already has.
- New props alone. Props change because the **parent** rendered, and that is what React follows.

## When it goes wrong

- **Typing is slow.** The text lives high up, and each letter calculates the whole page. Move the state down.
- **You do not know why something renders.** In the settings of the Profiler, switch on "Record why each component rendered while profiling".
- **A component renders, although its props did not change.** Its parent rendered. That is normal, and chapter [[memo]] shows how to skip it.
- **Setting the same value still causes one more call.** React may call the component once to make sure, and then stops there. Its children are not rendered.
- **It is slow only on your machine.** In development React does extra checks. Measure a production build.

## Words to know

- **Trigger, render, commit**: a change is requested, the new screen is calculated, the page is updated.
- **Re-render**: calling a component again.
- **Bail out**: React stops early, because nothing changed.
- **Fiber**: React's internal record for each component. It holds the state and makes it possible to pause work.
- **Profiler**: a tool that shows what rendered, when, and for how long.

## Try it yourself

1. In the first React example, give `Header` a prop that never changes. Does it still render? What does this tell you about props and renders?
2. In the second example, create `<SlowReport />` inside `Panel` instead of passing it in. Explain the difference in the console.
3. Install the React Developer Tools, and record this page in the Profiler while you switch between chapters.

## Recap

- Trigger, render, commit. Rendering is calculating, not painting.
- A render spreads to everything below.
- Measure before you improve.
- Move state down, or pass content as `children`. Often no `memo` is needed.
