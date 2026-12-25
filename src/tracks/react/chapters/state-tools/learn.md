# State management: which state belongs where?

"Redux or Zustand?" is the wrong first question. First sort your state. Each kind has a natural home, and after sorting, little is left for a global library. This chapter gives you the map. The chapters [[zustand]] and [[redux]] then teach the libraries themselves.

## The concept

State is not one thing. An open menu, a search text, a list of dishes and a cart have different owners, different lifetimes and different readers. If you treat them all the same, most of them end up in the wrong place.

So look at each piece and ask: who owns it, who needs it, and how long should it live?

## What you will learn

- Which five kinds of state there are, and where each belongs
- Why context is not a replacement for a store
- What a store and a selector are
- How to explain your choice in an interview

## In plain JavaScript

A store is not an idea of React. It is an old pattern, the **observer**: an object with a value, and a list of others who want to hear about changes.

```js run
const root = document.getElementById('root')

function createStore(state) {
  const listeners = new Set()
  return {
    get: () => state,
    set(next) {
      state = { ...state, ...next }
      listeners.forEach((listener) => listener())
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}

const cart = createStore({ lunches: 0 })
root.innerHTML = '<p><span class="badge">0</span></p><h3>Your cart is empty</h3><button>Add a lunch</button>'

cart.subscribe(() => { root.querySelector('.badge').textContent = cart.get().lunches })
cart.subscribe(() => { root.querySelector('h3').textContent = `Lunches in the cart: ${cart.get().lunches}` })
root.querySelector('button').onclick = () => cart.set({ lunches: cart.get().lunches + 1 })
```

This solves the problem of chapter [[events]]. The button does not have to know who shows the number. Whoever is interested subscribes. What is left by hand is the drawing, and the unsubscribing when a part disappears.

## How React solves it

React brings `useState` and context, but no store. Instead it offers a **socket** for any store: the Hook `useSyncExternalStore`. Libraries such as Zustand and Redux are the plugs that fit into it.

Why not simply subscribe in an effect and copy the value into a state? The store could change between the render and the effect. And because React can pause a render, two parts of one page could show two different versions. This is called **tearing**, and the Hook prevents it.

## Five kinds of state

- **Local:** only one component needs it. Is the menu open? Use `useState`.
- **URL:** it should survive a reload and travel with a link. Filters, page, tab.
- **Server:** it belongs to a database, and you hold a copy. Orders, dishes. Use a query cache.
- **Global and rarely changed:** language, theme, the user. Use context.
- **Global and often changed:** a cart, an editor with many tools. Use a store.

In a flat you do the same without thinking. The toothbrush is in the bathroom, the shared calendar hangs in the hall, and the library book is only borrowed. You do not put all of it on the kitchen table.

[picture]

## Why context is not a store

Everybody who reads a context renders when its value changes, even if they need only a small part of it.

```tsx run
import { createContext, memo, useContext, useState } from 'react'

const AppContext = createContext({ user: 'Asha', clicks: 0 })

const Greeting = memo(function Greeting() {
  const { user } = useContext(AppContext)
  console.log('Greeting rendered')
  return <h2>Hello {user}</h2>
})

export default function App() {
  const [clicks, setClicks] = useState(0)
  return (
    <AppContext value={{ user: 'Asha', clicks }}>
      <Greeting />
      <button onClick={() => setClicks(clicks + 1)}>{clicks} clicks</button>
    </AppContext>
  )
}
```

`Greeting` does not show the clicks. It has `memo`. It renders on every click anyway, because the context value is new.

You can split the context into two. That works for a few values. For many values that change often, you need another tool.

## What a store does

A **store** is an object outside React with three abilities: give me the state, change the state, tell me when it changes. Components subscribe with a **selector**, a function that picks a part. A component renders only if its part is different.

React has a Hook to connect any such object, `useSyncExternalStore(subscribe, getSnapshot)`.

```tsx run
import { useSyncExternalStore } from 'react'

function createStore<T>(state: T) {
  const listeners = new Set<() => void>()
  return {
    get: () => state,
    set: (next: Partial<T>) => {
      state = { ...state, ...next }
      listeners.forEach((listener) => listener())
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
  }
}

const kitchen = createStore({ open: true, orders: 3 })

function useKitchen<R>(select: (state: { open: boolean; orders: number }) => R) {
  return useSyncExternalStore(kitchen.subscribe, () => select(kitchen.get()))
}

function Sign() {
  console.log('Sign rendered')
  return <span className="badge">{useKitchen((s) => s.open) ? 'Open' : 'Closed'}</span>
}

function Orders() {
  console.log('Orders rendered')
  return <h2>{useKitchen((s) => s.orders)} orders</h2>
}

export default function App() {
  return (
    <>
      <Sign /><Orders />
      <div className="row">
        <button onClick={() => kitchen.set({ orders: kitchen.get().orders + 1 })}>New order</button>
        <button className="quiet" onClick={() => kitchen.set({ open: !kitchen.get().open })}>Open or close</button>
      </div>
    </>
  )
}
```

This is, in a few lines, the heart of Zustand and Redux. Each button renders only the component that cares.

One condition: `getSnapshot` must return the **same** value as long as nothing changed. A selector that builds a new array each time causes an endless loop.

## State in the URL

Ask: "If I send this page to a friend, what should they see?" Whatever belongs to the answer goes into the address: `/menu?area=kothrud&page=2`. Back button, reload and bookmarks then work by themselves. The router gives you Hooks for it, as chapter [[route-data]] shows.

## A path for the decision

- Can I calculate it? Then it is not state.
- Is it the server's? Query cache.
- Should it be in a link? URL.
- Does one component or one small area need it? `useState`, lifted if necessary.
- Do many need it, and it rarely changes? Context.
- Many, and often? A store.

## When it goes wrong

- **"Maximum update depth exceeded."** A selector returns a new object each time, for example with `filter(…)`. Select the raw data, and calculate while rendering.
- **Each letter in the search renders the whole app.** Everything is in one context. Move the search text to where it is used.
- **After signing out, the next person sees old data.** A store lives as long as the browser tab. Empty it when somebody signs out.
- **The page and the link show different filters.** The filter is in the URL and in the store. Choose one.

## Words to know

- **Store**: an object outside React that holds state and informs its listeners.
- **Selector**: a function that picks a part of the state.
- **Observer pattern**: one sends, and many subscribe.
- **Client state**: state that belongs to this browser, such as a cart.
- **Server state**: a copy of something that belongs to a server.
- **Tearing**: two parts of one page show different versions of the same data.

## Try it yourself

1. Take an app that you know, and sort its state into the five kinds. What is left for a store?
2. In the last example, add a component that shows "Busy" from five orders on. Select a boolean, not the number. How often does it render?
3. In the first React example, split the context into two, so that `Greeting` stays silent.

## Recap

- Sort first, then choose tools.
- Context has no selectors. All its readers render.
- A store lives outside React, and components subscribe to parts.
- `useSyncExternalStore` connects the two.
