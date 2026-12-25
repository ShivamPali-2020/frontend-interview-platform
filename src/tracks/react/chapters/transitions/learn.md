# Transitions: urgent and not urgent

Some updates must be instant. A letter that you type should appear at once. Others may take a moment, such as a long list of results. React can treat them differently, if you tell it which is which.

## The concept

JavaScript does one thing at a time. If a render takes 300 milliseconds, the browser cannot react to anything in that time, not even to the next letter.

A receptionist who fills in a long form ignores the person at the desk. A good one puts the form aside, helps the person, and then goes on. That is what **concurrent rendering** does. React can interrupt a render that is not urgent.

## What you will learn

- Why JavaScript can freeze a page
- How React separates urgent from less urgent work
- When to use `useDeferredValue`, and when `useTransition`
- What these tools cannot do

## In plain JavaScript

```js run
const root = document.getElementById('root')
root.innerHTML = '<label>Search <input></label><p class="card">Type quickly.</p>'

root.querySelector('input').oninput = (event) => {
  const until = performance.now() + 250 // plays a long calculation
  while (performance.now() < until) {}
  root.querySelector('p').textContent = `Results for "${event.target.value}"`
}
```

Your letters appear in jerks, because the browser cannot paint while your code is running.

In plain JavaScript you have three ways out. You can wait until the typing stops (**debounce**), move the work to a **Web Worker**, or cut it into small pieces with pauses in between. The third is the best for drawing a page, and the hardest by hand. In each pause the page would be half old and half new. And when a new letter arrives, you would have to throw away the rest and tidy up.

## How React solves it

React can cut its work into pieces, because rendering is only a **calculation**. It does not touch the page until the end, in the commit. So React can calculate a little, look whether somebody pressed a key, handle that first, and then continue or start again. Nobody ever sees a half-finished page.

This is why React insists on pure components (chapter [[props]]). A component that changes something outside while rendering would break when it is interrupted and called again.

## `useDeferredValue`: let one part lag behind

You give it a value and get back the same value, but late. React first renders with the **old** one, so the urgent part is quick. Then it renders again in the background with the new one.

```tsx run
import { memo, useDeferredValue, useState } from 'react'

const SlowList = memo(function SlowList({ query }: { query: string }) {
  const until = performance.now() + 250 // plays a slow component
  while (performance.now() < until) {}
  console.log('list for', query || '(nothing)')
  return <p className="card">Results for "{query}"</p>
})

export default function App() {
  const [query, setQuery] = useState('')
  const late = useDeferredValue(query)
  return (
    <>
      <label>Search <input value={query} onChange={(e) => setQuery(e.target.value)} /></label>
      <div style={{ opacity: late === query ? 1 : 0.5 }}>
        <SlowList query={late} />
      </div>
    </>
  )
}
```

Type quickly. Then replace `query={late}` with `query={query}` and type again. Feel the difference.

Three things make it work:

- The slow component is wrapped in `memo`. Otherwise it renders in the urgent pass as well, and nothing is gained.
- If a new letter arrives, React **drops** the unfinished background render.
- `late !== query` tells you that the list is old, so you can make it paler.

[picture]

## `useTransition`: mark an update as not urgent

If you control the place where the state is set, mark the update itself.

```tsx run
import { useState, useTransition } from 'react'

function Slow({ name }: { name: string }) {
  const until = performance.now() + 500
  while (performance.now() < until) {}
  return <p className="card">{name}</p>
}

const Tab = ({ name }: { name: string }) =>
  name === 'Orders'
    ? <>{Array.from({ length: 6 }, (_, i) => <Slow key={i} name={`Order ${i + 1}`} />)}</>
    : <p className="card">{name}</p>

export default function App() {
  const [tab, setTab] = useState('Menu')
  const [isPending, startTransition] = useTransition()
  return (
    <>
      <div className="row">
        {['Menu', 'Orders', 'Help'].map((name) => (
          <button key={name} className="quiet" aria-pressed={tab === name} onClick={() => startTransition(() => setTab(name))}>{name}</button>
        ))}
        {isPending && <small>Preparing…</small>}
      </div>
      <Tab name={tab} />
    </>
  )
}
```

Click "Orders", which is slow, and right after it "Help". You do not have to wait for the orders. The transition was interrupted.

`isPending` is true while React works in the background. The old tab stays visible, and with Suspense it is not replaced by a fallback.

Several transitions can run side by side. Since version 19.3, a slow one no longer holds up the others. And the change itself can be animated, as you will see in chapter [[activity]].

## Which one?

- **You set the state yourself:** `useTransition`.
- **You only receive the value,** as a prop or from a hook: `useDeferredValue`.

Never put the state of a text field into a transition. The field must follow the keyboard at once.

## What it is not

- **Not faster.** The work is the same. It only no longer blocks the person. First ask whether the work can be smaller, for example with fewer elements on the page.
- **Not a debounce.** A debounce waits a fixed time and then blocks anyway. React starts at once and adapts to the speed of the device.
- **Not fewer requests.** Every value can still cause one. To protect the server, use a debounce or a cache.

And one limit: React can pause **between** components, not in the middle of one. A single component that calculates for 300 milliseconds still blocks.

## When it goes wrong

- **It is still slow with `useDeferredValue`.** The slow component is not wrapped in `memo`, so it renders in the urgent pass too.
- **The text field itself lags.** You put its state into the transition. Keep that update urgent.
- **An update after `await` is not part of the transition.** Wrap it in another `startTransition`.
- **Nothing helps.** One single component calculates for too long, and React can only pause between components. Show fewer rows, or calculate in a Web Worker.

## Words to know

- **Main thread**: the one lane on which JavaScript, layout and painting take turns.
- **Concurrent rendering**: React can pause, continue or drop a render.
- **Transition**: an update that may be interrupted.
- **Debounce**: waiting until there is a pause in the events.
- **INP**: a measure by Google for how quickly a page reacts to a person.

## Try it yourself

1. In the first React example, remove `memo`. Type quickly, and explain what you feel.
2. In the second example, replace `startTransition(() => setTab(name))` with `setTab(name)`. Click "Orders", and right after it "Help".
3. Show "Updating…" next to the search field while the list is old. Do you need a new state for that?

## Recap

- Urgent: typing, clicking, dragging. Not urgent: the results.
- `useDeferredValue` delays a value, `useTransition` marks an update.
- The deferred part must be memoized.
- It keeps the page responsive. It does not make it faster.
