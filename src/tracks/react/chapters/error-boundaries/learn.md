# Error boundaries

If one component throws an error while rendering, React removes the **whole** app and leaves a white page. That sounds harsh, but a wrong screen can be worse than none. Your job is to decide how far an error may spread.

## The concept

In a house with one fuse, a broken lamp makes everything dark. With a fuse for each room, only the kitchen goes dark, and you can still find the fuse box.

An **error boundary** is such a fuse. It catches errors from the components below, and shows something else in their place. The rest of the page does not notice.

## What you will learn

- What React does when a component throws an error
- How to limit the damage to a small part of the page
- Which errors a boundary cannot catch, and what to do then
- How to learn about errors that your users see

## In plain JavaScript

```js run
const root = document.getElementById('root')
const parts = {
  search: () => '<p class="card">Search for a dish</p>',
  map: () => {
    const rider = undefined
    return `<p class="card">The rider is at ${rider.position}</p>`
  },
  help: () => '<p class="card">Call us: 020 0000</p>',
}

for (const [name, draw] of Object.entries(parts)) {
  try {
    root.innerHTML += draw()
  } catch (error) {
    console.log(name, 'failed:', error.message)
    root.innerHTML += '<p class="card error">Not available at the moment</p>'
  }
}
```

In plain JavaScript an ordinary `try`/`catch` is enough, because **you** call the functions. In React you do not. `<RiderMap />` only creates a description. React calls the function later, when your `try` is long over. So this catches nothing:

```tsx
try {
  return <RiderMap /> // only a description, nothing runs yet
} catch {
  return <p>Not available</p> // never reached
}
```

This is a popular interview question, and now you know the reason.

## How React solves it

React itself puts a `try`/`catch` around each call of a component. When one throws, React walks up the tree to the closest error boundary and lets it show its fallback. If it finds none, it removes everything. So it is your job to say which parts may fail alone.

The picture shows a page with reviews from customers. One of them is broken.

[picture]

## Writing one

It is the last common reason to write a class, because there is no Hook for it yet. Chapter [[class-components]] explains the syntax. You write it once for the whole app, or use the small package `react-error-boundary`.

```tsx run
import { Component, useState, type ErrorInfo, type ReactNode } from 'react'

type Props = { fallback: ReactNode; children: ReactNode }

class ErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true } // show the fallback on the next render
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.log('Send to the error service:', error.message, info.componentStack)
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function Weather() {
  const [data, setData] = useState<{ temp: number } | undefined>({ temp: 31 })
  return (
    <div className="card">
      <p>{data!.temp} degrees</p>
      <button onClick={() => setData(undefined)}>Break me</button>
    </div>
  )
}

export default function App() {
  return (
    <>
      <h1>Order lunch</h1>
      <ErrorBoundary fallback={<p className="card">The weather is not available.</p>}>
        <Weather />
      </ErrorBoundary>
      <p>The rest of the page still works.</p>
    </>
  )
}
```

- `getDerivedStateFromError` runs while rendering and switches to the fallback. It must be pure.
- `componentDidCatch` runs afterwards. Report the error there.

## What it catches, and what it does not

It catches errors that happen **while React renders** the components below: in the body, in effects, in `lazy` and `use`, and in actions that run in a transition.

It does **not** catch errors in:

- event handlers
- ordinary asynchronous code, such as a timer or a `fetch(…).then`
- the boundary itself

In those cases React is not in the middle of rendering. The page is still fine, only the action failed. Use `try`/`catch` and show a message through state.

## Where to put them

- One around the whole app, as the last safety net with "Something went wrong".
- One around each page, so that the navigation survives.
- One around parts that are less important than the rest: reviews, adverts, recommendations.

Ask: "If this part breaks, what must keep working?" Not every button needs one.

## Offer a way back

A dead end is frustrating. Give the fallback a "Try again" button that resets the boundary. A simple way is a `key`: with a new key, React builds the boundary and everything in it from scratch.

Trying again only helps when the cause can disappear, such as a network problem. If the data itself is wrong, it will fail again.

## Know about every error

When you create the root, you can pass `onCaughtError` and `onUncaughtError`. They hear about all errors, so you can report them in one place. Users rarely write to you. Most just leave.

## When it goes wrong

- **An error in a click handler does not reach the boundary.** Handlers do not run while rendering. Catch the error there, and keep the message in state.
- **The boundary is still broken on the next page.** It remembers that it failed. Give it a `key` that changes with the page, such as the path.
- **"Try again" fails at once.** The cause is still there, for example the same wrong data. Load the data again before you reset.
- **You hear of errors only from angry customers.** Report them in `componentDidCatch`, or with `onCaughtError` and `onUncaughtError` at the root.

## Words to know

- **Error boundary**: a component that catches errors from below.
- **Fallback**: what it shows instead.
- **Component stack**: the path through the tree to the component that failed.
- **Graceful degradation**: one part fails, and the rest stays useful.

## Try it yourself

1. Put a second `<Weather />` into its own boundary. Break one of them. What happens to the other?
2. Move the boundary so that it is around the whole page. What does a user lose now?
3. Add a button "Try again" to the fallback. Hint: a state `attempt` in `App`, used as the `key` of the boundary.

## Recap

- Without a boundary, one error removes the whole app.
- Boundaries catch errors during rendering, not in handlers or timers.
- Place them by importance: app, page, optional parts.
- Show a useful fallback, a way back, and report the error.
