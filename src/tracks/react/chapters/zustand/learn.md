# Zustand: a small store with a hook

Chapter [[state-tools]] showed when state belongs in a store: many components read it, and it changes often. Now you meet a real one. **Zustand** consists of almost nothing, a single function called `create`. The art is not in writing to it. The art is in reading from it.

## The concept

Think of the notice board in the hall of an office. Nobody carries a message from the director through all departments any more. Whoever changes something writes it on the board. And everyone looks only at the corner that concerns them.

Zustand is such a board. The name is the German word for "state". The board hangs outside of React, any component can read it, and each one says which corner it is interested in. This choice of a corner is the **selector**, and most problems with Zustand come from a missing or a careless one.

## What you will learn

- How to build a store with values and actions
- Why the selector decides how much is rendered
- What to do when a selector builds a new list
- How to keep a store after a reload, and how to organise and test it
- When Zustand is the wrong tool

## In plain JavaScript

```js run
const root = document.getElementById('root')
root.innerHTML = '<p class="card"></p><p class="card"></p><div class="row"><button>Add a lunch</button><button class="quiet">Ring the bell</button></div>'
const [cartLine, bellLine] = root.querySelectorAll('p')
const [add, ring] = root.querySelectorAll('button')

function createStore(build) {
  const listeners = new Set()
  const set = (change) => {
    state = { ...state, ...change(state) }
    listeners.forEach((listener) => listener())
  }
  let state = build(set)

  return {
    get: () => state,
    // Calls back only when the selected part is different.
    watch(select, draw) {
      let last = select(state)
      draw(last)
      listeners.add(() => {
        const next = select(state)
        if (next === last) return
        last = next
        draw(next)
      })
    },
  }
}

const store = createStore((set) => ({
  lunches: 0,
  bells: 0,
  add: () => set((s) => ({ lunches: s.lunches + 1 })),
  ring: () => set((s) => ({ bells: s.bells + 1 })),
}))

store.watch((s) => s.lunches, (n) => { console.log('draws the cart'); cartLine.textContent = `Lunches: ${n}` })
store.watch((s) => s.bells, (n) => { console.log('draws the bell'); bellLine.textContent = `Bells: ${n}` })
add.onclick = store.get().add
ring.onclick = store.get().ring
```

Read the console. Each button draws only one line, because each line has said what it is interested in. This is nearly all of Zustand, and React does not appear in it.

What is still missing? Somebody has to draw, and to stop listening when a part of the page disappears. And if React pauses a render, it must not mix two versions of the store.

## How Zustand solves it

Zustand is this store plus one Hook. The Hook subscribes when the component appears and unsubscribes when it goes. After each change it runs your selector again, and the component renders only if the result is different. Under the hood it uses `useSyncExternalStore`, which you know from chapter [[state-tools]].

| Question | Context | Zustand |
| --- | --- | --- |
| Where is the state? | in a component with a provider | in a file, outside of React |
| Who renders after a change? | everybody who reads it | whoever selected the part that changed |
| Can other code use it? | no, only components | yes, with `getState` |
| Good for | values that rarely change | values that change often and have many readers |

[picture]

## Your first store

```tsx run
import { create } from 'zustand'

type Cart = {
  lunches: number
  add: () => void
  clear: () => void
}

const useCart = create<Cart>()((set) => ({
  lunches: 0,
  add: () => set((state) => ({ lunches: state.lunches + 1 })),
  clear: () => set({ lunches: 0 }),
}))

function Badge() {
  const lunches = useCart((state) => state.lunches)
  return <span className="badge">{lunches} in the cart</span>
}

function Buttons() {
  const add = useCart((state) => state.add)
  const clear = useCart((state) => state.clear)
  return (
    <div className="row">
      <button onClick={add}>Add a lunch</button>
      <button className="quiet" onClick={clear}>Clear</button>
    </div>
  )
}

export default function App() {
  return <><header><h1>Dabba</h1><Badge /></header><Buttons /></>
}
```

`Badge` and `Buttons` do not know each other, and `App` knows nothing about a cart. No props, no provider.

- Values and the functions that change them live together. These functions are called **actions**.
- **`set` merges.** You return only what changes, but only on the first level. Nested objects must be copied, as in chapter [[immutable]], or you add the middleware `immer`.
- The second pair of parentheses in `create<Cart>()(…)` is for TypeScript. In JavaScript you write `create((set) => …)`.

## The selector decides

```tsx run
import { create } from 'zustand'

type Kitchen = { orders: number; note: string; write: (note: string) => void }

const useKitchen = create<Kitchen>()((set) => ({
  orders: 3,
  note: '',
  write: (note) => set({ note }),
}))

function Everything() {
  const { orders } = useKitchen()
  console.log('Everything renders')
  return <p className="card">Without a selector: {orders} orders</p>
}

function OnlyOrders() {
  const orders = useKitchen((s) => s.orders)
  console.log('OnlyOrders renders')
  return <p className="card">With a selector: {orders} orders</p>
}

function Note() {
  const note = useKitchen((s) => s.note)
  const write = useKitchen((s) => s.write)
  return <input aria-label="Note" placeholder="Write a note" value={note} onChange={(e) => write(e.target.value)} />
}

export default function App() {
  return <><Everything /><OnlyOrders /><Note /></>
}
```

Write a note. `Everything` renders at each letter, although it shows only the orders. `useKitchen()` means "tell me about everything". The curly braces come too late, because Zustand never sees them.

So remember one rule: **one selector for each value.** An action never changes, so selecting it costs nothing.

## When a selector builds something new

```tsx run
import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'

const useCart = create(() => ({
  lines: [{ dish: 'Paneer thali', amount: 1 }, { dish: 'Idli sambar', amount: 2 }],
}))

const oneMore = () => useCart.setState((s) => ({
  lines: s.lines.map((line, i) => (i === 0 ? { ...line, amount: line.amount + 1 } : line)),
}))

function Names() {
  const names = useCart(useShallow((s) => s.lines.map((line) => line.dish)))
  console.log('Names renders')
  return <p>{names.join(' and ')}</p>
}

function Total() {
  const total = useCart((s) => s.lines.reduce((sum, line) => sum + line.amount, 0))
  return <h2>{total} lunches</h2>
}

export default function App() {
  return <><Total /><Names /><button onClick={oneMore}>One more paneer thali</button></>
}
```

`Total` returns a number, and numbers are easy to compare. `Names` returns a list, and `map` builds a new one each time. Zustand compares with `===`. It would see something new after every look, and React would stop with "Maximum update depth exceeded".

**`useShallow`** looks inside. If all entries are the same as before, it returns the old list, and nothing renders. Remove it in the example, and see what happens.

## Actions hold the rules

An action may read with `get`, and it may wait. There is no special tool for that.

```tsx
const useCart = create<Cart>()((set, get) => ({
  lines: [],
  addDish: (dish) => {
    if (get().lines.length >= 20) return   // the rule is here, and nowhere else
    set((s) => ({ lines: [...s.lines, dish] }))
  },
  checkout: async () => {
    await placeOrder(get().lines)
    set({ lines: [] })
  },
}))
```

Name actions after what happens, `addDish` and `checkout`, and not `setLines`. Otherwise each component needs to know the rules.

Do not load the menu into the store, though. It belongs to the server, and chapter [[server-state]] has the better tool.

## Keep it after a reload

A **middleware** wraps the store and adds an ability. `persist` writes the state to the storage of the browser.

```tsx run
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type Cart = { lunches: number; add: () => void }

const useCart = create<Cart>()(
  persist(
    (set) => ({
      lunches: 0,
      add: () => set((s) => ({ lunches: s.lunches + 1 })),
    }),
    { name: 'dabba-cart', version: 1 },
  ),
)

export default function App() {
  const lunches = useCart((s) => s.lunches)
  const add = useCart((s) => s.add)
  return <><h2>{lunches} lunches</h2><button onClick={add}>Add a lunch</button></>
}
```

Add some lunches and then change a word in the code, so that the example starts again. The number is still there.

With this, the browser holds data that an older version of your code has written. Raise `version` when the shape changes, and convert the old one with `migrate`. Never store passwords or tokens like this.

## Where the store lives

```tsx
// features/cart/store.ts
const useCartStore = create<Cart>()(/* … */)

export const useCartCount = () => useCartStore((s) => s.lines.length)
export const useAddDish = () => useCartStore((s) => s.addDish)
```

Keep the store private and export small Hooks. Then nobody can forget the selector, and you can rebuild the inside without touching twenty files.

One store or several? The documentation recommends one, divided into **slices**. Many teams prefer a small store for each feature. Both work. Decide once, and write it down.

## On the server and in tests

A store in a file exists **once**. In a browser that is right. On a server it would be shared by all visitors, and one of them would see the cart of another. There you create a store for each request and hand it down with context.

In tests, the store survives from one test to the next. Reset it with `useCart.setState(useCart.getInitialState(), true)`.

## When it goes wrong

- **"Maximum update depth exceeded."** The selector builds a new list or object. Use `useShallow`, or select the raw data and calculate while rendering.
- **Everything renders all the time.** Search for `useCart()` with empty parentheses.
- **The state changes, but the screen does not.** You changed the old list, for example with `push`. Make a copy.
- **After a release, some people see a crash.** Their browser holds a state in the old shape. Use `version` and `migrate`.

## Words to know

- **Store**: an object outside React that holds state and informs its listeners.
- **Selector**: a function that picks the part you want to hear about.
- **Action**: a function in the store that changes it, with the rules.
- **Shallow comparison**: compare the entries of two lists, but do not look inside the entries.
- **Middleware**: a wrapper that adds an ability, such as `persist` or `devtools`.
- **Slice**: a part of a large store, in a file of its own.

## Try it yourself

1. In the example with the kitchen, add a button for a new order, and a component that shows "Busy" from five orders on. It should render only when the word changes.
2. In the example with the names, remove `useShallow` and repair it in another way: select `lines`, and call `map` while rendering. How often does `Names` render now?
3. In the last example, rename `lunches` to `count`. Raise the version to 2 and write `migrate`, so that nobody loses a cart.

## Recap

- A store is a board outside of React. The Hook connects a component with one corner of it.
- One selector for each value. Never the whole store.
- If a selector builds something, use `useShallow`.
- The rules belong in actions, and server data does not belong in the store.
