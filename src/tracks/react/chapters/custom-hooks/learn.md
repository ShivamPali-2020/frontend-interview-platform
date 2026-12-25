# Custom hooks

React has Hooks such as `useState` and `useEffect`. You can write your own. A **custom hook** is a function that uses other Hooks, so that components can share behaviour and stay easy to read.

## The concept

If you write the same steps again and again, you put them into a function. For behaviour with a memory and a life cycle, such as "listen to the network, and stop listening later", an ordinary function is not enough. The state must belong to a component.

A custom hook solves this. It is a function that runs **inside** the component that calls it. So its state and its effects belong to this component, as if you had written them there.

## What you will learn

- How to take behaviour out of a component and give it a name
- Why two components with the same hook do not share their state
- How to design the inputs and outputs of a hook
- When a hook is worth it, and when not

## In plain JavaScript

```js run
const root = document.getElementById('root')

// Reusable, but everybody who uses it has three duties.
function watchNetwork(onChange) {
  const update = () => onChange(navigator.onLine)
  addEventListener('online', update)
  addEventListener('offline', update)
  update()
  return () => {
    removeEventListener('online', update)
    removeEventListener('offline', update)
  }
}

root.innerHTML = '<p></p><button>Remove the status</button>'
const text = root.querySelector('p')
const stop = watchNetwork((online) => {
  text.textContent = online ? 'Connected' : 'No network'
})
root.querySelector('button').onclick = () => {
  stop()
  text.remove()
}
```

This is good plain JavaScript. But look at the duties of the user: update the page at every change, keep the function `stop`, and call it at the right moment. Forget the last one, and the listener lives for ever.

## How React solves it

A hook takes over all three duties. You write `const online = useOnlineStatus()`, and that is all. The value is there, the component renders when it changes, and the cleanup runs by itself when the component disappears.

Before Hooks came in 2019, sharing such behaviour needed wrappers around components. Chapter [[headless]] shows these older patterns. Hooks made most of them unnecessary, because they share logic without changing the component tree.

The picture shows an app in which five screens load data in the same way.

[picture]

## Give behaviour a name

Compare the driver of a car with a mechanic. The driver says "brake" and does not think about fluid and discs. A custom hook lets a component say **what** it wants, and hides **how** it works.

```tsx run
import { useEffect, useState } from 'react'

function useOnlineStatus() {
  const [online, setOnline] = useState(navigator.onLine)
  useEffect(() => {
    const update = () => setOnline(navigator.onLine)
    addEventListener('online', update)
    addEventListener('offline', update)
    return () => {
      removeEventListener('online', update)
      removeEventListener('offline', update)
    }
  }, [])
  return online
}

function Status() {
  return <p className={useOnlineStatus() ? 'ok' : 'error'}>{useOnlineStatus() ? 'Connected' : 'No network'}</p>
}

function SaveButton() {
  const online = useOnlineStatus()
  return <button disabled={!online}>{online ? 'Save the menu' : 'Waiting for the network…'}</button>
}

export default function App() {
  return <><Status /><SaveButton /></>
}
```

Switch off your Wi-Fi for a moment, or choose "Offline" in the Network tab of the DevTools. Both components react, and neither contains an effect.

## The name must start with `use`

`useOnlineStatus`, `useCart`. The name is a promise and a warning: "There may be state and effects in here." It also lets the linter check the rules of Hooks.

If a function calls no Hooks, do not call it `use…`. `getTotal(cart)` is an ordinary function, and ordinary functions are easier to use. You may even call them in a condition.

## Hooks share logic, not state

This is the most common misunderstanding. If two components call the same hook, they do **not** share the state. Each call has its own.

```tsx run
import { useState } from 'react'

function useToggle(start = false) {
  const [on, setOn] = useState(start)
  return [on, () => setOn(!on)] as const
}

function Switch({ label }: { label: string }) {
  const [on, toggle] = useToggle()
  return <button aria-pressed={on} onClick={toggle}>{label}: {on ? 'on' : 'off'}</button>
}

export default function App() {
  return <div className="row"><Switch label="Vegetarian" /><Switch label="Spicy" /></div>
}
```

A hook is a recipe, not a pot. Two cooks with the same recipe still have two pots. To share the state itself, lift it up or use context.

## Values flow through on every render

A hook runs again with every render of its component. So you can pass props and state in, and it always sees the newest ones. You can also pass the result of one hook to the next:

```tsx
const [city, setCity] = useState('Pune')
const kitchens = useKitchens(city)
const nearest = useNearest(kitchens)
```

If a hook receives a function, that function is probably new on every render. Do not put it straight into the dependencies of an effect, or the effect restarts all the time. Wrap it in `useEffectEvent`.

## When is it worth it?

- Two components contain the same effect.
- A component contains an effect that distracts from what it does.
- You want to hide how something outside works, so that you can replace it later.

Name hooks after a **purpose**: `useChatRoom(options)`, `useOnlineStatus()`. Avoid general ones such as `useMount(fn)`. They hide the dependencies, and the linter can no longer help you. If your hook is part of a library, `useDebugValue(value)` gives it a label in the React DevTools.

Not every small repetition needs a hook. Three similar lines are fine.

## When it goes wrong

- **Two components use the same hook and show different values.** Each call has its own state. To share it, lift it up, or use a context or a store.
- **The effect in the hook restarts all the time.** The caller passes an object or a function that is new in each render. Pass simple values, or call the function through `useEffectEvent`.
- **The linter complains about a Hook in an ordinary function.** The name does not start with `use`. Rename it, and call it only at the top level.
- **Nobody understands what the hook does.** It does too much, or its name says how and not what. Split it.

## Words to know

- **Custom hook**: a function with a `use` name that calls other Hooks.
- **Stateful logic**: behaviour that needs a memory.
- **Encapsulation**: hiding how something works behind a simple interface.
- **Rules of Hooks**: only at the top level, and only in components and hooks.

## Try it yourself

1. Extend `useToggle` so that it can also set the value to true or to false. What should it return, an array or an object?
2. Write `useWindowWidth()` from the exercise in chapter [[effects]].
3. Write `useDebounced(value, ms)`. It returns the value only after it has been quiet for a while. This is a classic in interviews.

## Recap

- A custom hook is a function with a `use` name that calls Hooks.
- It shares behaviour. Every call has its own state.
- Hide effects in hooks with a clear purpose.
- A function without Hooks stays an ordinary function.
