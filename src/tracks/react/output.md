Every question has a title, under which the answer is saved, a page to read more, sometimes a question that does not give
the answer away, the code, what its console says, and why. `docs/content.md` explains the format, and `output.test.ts` runs
everything and compares.

# State and events

## Four updates in one click: what does the console say?

[[snapshots]]

```tsx run
import { useState } from 'react'

export default function App() {
  const [lunches, setLunches] = useState(0)
  console.log('render', lunches)

  function order() {
    setLunches(lunches + 1)
    setLunches((n) => n * 10)
    setLunches(lunches + 2)
    setLunches((n) => n * 10)
    console.log('handler', lunches)
  }

  return <button onClick={order}>Order</button>
}
```

```console
render 0
(click "Order")
handler 0
render 20
```

```traps
render 1
render 10
handler 20
```

React does not carry out an update at once. It writes all four into a queue, lets the handler finish, and renders one time. Then it works through the queue from the top: the value 1, times ten is 10, then the value 2, which throws the 10 away, and times ten is 20.

`lunches` in the handler is still 0, because it is a constant of this render. Both `lunches + 1` and `lunches + 2` were calculated with it.

### And then they ask: what does a second click show?

220. React finishes one click before it looks at the next, so the second handler belongs to the render with 20. It puts 21 into the queue, then times ten, then 22, then times ten.

## This button always sets the same number. How often does the page render in three clicks?

[[rendering]]

```tsx run
import { useState } from 'react'

function Table() {
  console.log('Table renders')
  return <p>A table at the window</p>
}

export default function App() {
  const [seats, setSeats] = useState(0)
  console.log('App renders', seats)
  return (
    <>
      <button onClick={() => setSeats(5)}>Five seats</button>
      <Table />
    </>
  )
}
```

```console
App renders 0
Table renders
(click "Five seats")
App renders 5
Table renders
(click "Five seats")
App renders 5
(nothing)
(click "Five seats")
(nothing)
(nothing)
```

The first click changes 0 to 5, so both render. The third one does nothing at all. The surprise is the second: the number is the same, and React still calls `App` once more. At this moment it is not yet sure that nothing else is waiting. After the call it is, so it stops there. `Table` does not render, no effect runs, and the page is not touched.

That is why I do not count on "same value, no render". React promises only that the **children** and the effects are skipped. If one more call of a component does harm, the component is not pure.

### And then they ask: and with `setSeats({ ...seats })`?

Then everything renders each time. React compares with `Object.is`, and a copy is a new object, even if every field in it is the same.

## This component sets its state while it renders. How often do `Menu` and `Row` run after the click?

[[reset-state]]

```tsx run
import { useState } from 'react'

function Row({ chosen }: { chosen: string }) {
  console.log('Row shows', chosen)
  return <p>{chosen}</p>
}

function Menu({ city }: { city: string }) {
  const [last, setLast] = useState(city)
  const [chosen, setChosen] = useState('thali')
  console.log('Menu renders', city, chosen)

  if (city !== last) {
    setLast(city)
    setChosen('nothing')
  }
  return <Row chosen={chosen} />
}

export default function App() {
  const [city, setCity] = useState('Pune')
  return (
    <>
      <button onClick={() => setCity('Mumbai')}>
        Mumbai
      </button>
      <Menu city={city} />
    </>
  )
}
```

```console
Menu renders Pune thali
Row shows thali
(click "Mumbai")
Menu renders Mumbai thali
Menu renders Mumbai nothing
Row shows nothing
```

```traps
Menu renders Pune nothing
```

`Menu` twice, `Row` once. If a component sets its own state while it renders, React throws the result away and calls it again immediately, before it goes to the children, and long before the page changes. Nobody ever sees the thali in Mumbai.

With an effect, the first round would go through all children and onto the page, and then everything would start again. Still, this trick has strict rules: only the own state, and only behind a condition. Otherwise you get "Too many re-renders". So I use it rarely. Here `<Menu key={city} />` says the same in one word.

### And then they ask: why is `last` a state and not a ref?

React may throw a render away, for example because something more urgent has arrived. A change of state disappears together with it. A ref would already be changed, and the next attempt would believe that the city is the same as before.

## A component keeps a function in its state. What happens when you press both buttons?

[[events]]

```tsx run
import { useState } from 'react'

const ring = () => console.log('ring!')
const flash = () => console.log('flash!')

export default function App() {
  const [alarm, setAlarm] = useState(() => ring)

  return (
    <div className="row">
      <button onClick={() => setAlarm(flash)}>
        Use the light
      </button>
      <button onClick={() => alarm()}>Test the alarm</button>
    </div>
  )
}
```

```console
(click "Use the light")
flash!
(click "Test the alarm")
Uncaught TypeError: alarm is not a function
```

```traps
ring!
(nothing)
```

The first click already prints "flash!", and the second one crashes. If a setter receives a function, React takes it for an updater. It calls the function with the old state and keeps what comes back. `flash` returns nothing, so the state is now `undefined`.

The first line does it right: `useState(() => ring)` **returns** the function. The click needs the same, `setAlarm(() => flash)`. Better still, I would store plain data, such as `'light'`, and look up the function when I need it. Data can be compared, saved and read in the DevTools.

### And then they ask: what is the difference between `useState(loadCart())` and `useState(loadCart)`?

`loadCart()` runs in every render, and React throws away all results but the first. Without the parentheses, React calls it only when the component appears. For a number that does not matter. For reading a long text from `localStorage` it does.

## A native listener is on the card, a React handler on the button inside. Which one runs first?

[[events]]

```tsx run
import { useEffect, useRef } from 'react'

export default function App() {
  const card = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = card.current!
    const listen = () => console.log('card, native')
    node.addEventListener('click', listen)
    return () => node.removeEventListener('click', listen)
  }, [])

  return (
    <div
      ref={card}
      className="card"
      onClick={() => console.log('card, React')}
    >
      <button
        onClick={(event) => {
          event.stopPropagation()
          console.log('button, React')
        }}
      >
        Add
      </button>
    </div>
  )
}
```

```console
(click "Add")
card, native
button, React
(nothing)
```

```traps
card, React
```

The native one, although its element is further out. React does not put listeners on your elements. It listens at the root of the app. So the event first travels through the real page, from the button up to the root, and passes the card on its way. Only when it has arrived does React start its own round, from the button to the card.

This also explains the missing line. `stopPropagation` stops React's round, so "card, React" never appears. For the native listener it comes too late.

### And then they ask: a menu closes when somebody clicks anywhere on `document`. Does `stopPropagation` in a React handler keep it open?

Yes, because `document` is above the root, and the real event stops at the root. But the next developer will not see this connection. I would rather check in the listener whether the click was inside: `if (menu.contains(event.target)) return`.

## `event.currentTarget` is there, and after `await` it is `null`. Why?

[[forms]]

The handler reads `event.currentTarget` before and after `await`. What does it find?

```tsx run
import { useState, type SubmitEvent } from 'react'

const save = () =>
  new Promise((done) => setTimeout(done, 500))

export default function App() {
  const [saved, setSaved] = useState(false)

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    console.log('before:', event.currentTarget?.tagName)
    await save()
    console.log('after:', event.currentTarget?.tagName)
    setSaved(true)
    event.currentTarget.reset()
  }

  return (
    <form onSubmit={submit}>
      <input aria-label="Name" defaultValue="Asha" />
      <button>Save</button>
      {saved && <p>Saved</p>}
    </form>
  )
}
```

```console
(click "Save")
before: FORM
(1 second later)
after: undefined
Uncaught (in promise) TypeError: Cannot read properties of null (reading 'reset')
```

```traps
after: FORM
after: BUTTON
before: BUTTON
(nothing)
```

`currentTarget` means "the element whose handler is running right now". It has a value only while the event travels through the page. At the first `await` the handler gives the control back, the journey ends, and the value is `null`. So `reset()` throws, although the data was saved.

I read everything that I need from an event **before** the first `await`: `const form = event.currentTarget`. `event.target` stays, but in a click it can be the icon inside the button.

### And then they ask: would you reset the form like this at all?

In React 19 I would write `<form action={save}>`. When the action succeeds, React resets the uncontrolled fields by itself, and `useFormStatus` tells me that it is still running.

# What renders, and when

## `Amount` does not show the note, but it renders with every letter of it. What can you do?

[[context]]

Somebody types one letter into the note. Which components render?

```tsx run
import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from 'react'

const Order = createContext({
  amount: 1,
  note: '',
  write: (_note: string) => {},
})

function Amount() {
  const { amount } = useContext(Order)
  console.log('Amount renders')
  return <p>{amount} lunch</p>
}

function Note() {
  const { note, write } = useContext(Order)
  console.log('Note renders')
  return (
    <input
      aria-label="Note"
      value={note}
      onChange={(event) => write(event.target.value)}
    />
  )
}

function Address() {
  console.log('Address renders')
  return <p>Main Street 4</p>
}

function OrderProvider({
  children,
}: {
  children: ReactNode
}) {
  const [note, write] = useState('')
  return (
    <Order value={{ amount: 1, note, write }}>
      {children}
    </Order>
  )
}

export default function App() {
  return (
    <OrderProvider>
      <Amount />
      <Address />
      <Note />
    </OrderProvider>
  )
}
```

```console
Amount renders
Address renders
Note renders
(type "m")
Amount renders
Note renders
(nothing)
```

A component can only subscribe to a whole context, not to a part of it. The braces in `const { amount } = …` come too late, and `memo` around `Amount` does not help either, because the change does not come through the props. `Address` shows how it should be: it reads no context, and its element comes from `App`, which has not rendered. So React skips it.

The simplest cure is two contexts, one for what rarely changes and one for the note. If there are many values, I put a small store into the context. The store itself is always the same object, so the context never causes a render, and each component subscribes to its part:

```tsx
function useOrder<T>(select: (order: OrderState) => T) {
  const store = useContext(OrderStore)
  return useSyncExternalStore(store.subscribe, () => select(store.get()))
}

const amount = useOrder((order) => order.amount)
```

### And then they ask: is one extra render of `Amount` really a problem?

Here it is not. It takes a fraction of a millisecond, and I would leave it. It becomes one when the component is expensive, or when hundreds of rows read the same context. So I measure first, and split the context if the profiler says so.

## The comparison of `memo` ignores the function. Why does the cart lose a dish?

[[memo]]

The comparison of `memo` ignores the function. What is in the cart after two clicks?

```tsx run
import { memo, useState } from 'react'

const Row = memo(
  function Row({
    dish,
    onAdd,
  }: {
    dish: string
    onAdd: () => void
  }) {
    return (
      <p>
        <button onClick={onAdd}>{dish}</button>
      </p>
    )
  },
  // "The function never matters."
  (before, after) => before.dish === after.dish,
)

export default function App() {
  const [cart, setCart] = useState<string[]>([])
  console.log('cart:', cart.join(', ') || 'empty')

  return ['Thali', 'Idli'].map((dish) => (
    <Row
      key={dish}
      dish={dish}
      onAdd={() => setCart([...cart, dish])}
    />
  ))
}
```

```console
cart: empty
(click "Thali")
cart: Thali
(click "Idli")
cart: Idli
```

```traps
cart: Thali, Idli
(nothing)
```

The rows never render again, so they keep the very first `onAdd`. That function belongs to the first render, in which the cart was empty. The click on "Idli" adds it to the empty cart, and the thali is gone. Nothing warns you, and with one dish in the test nobody notices.

A comparison of your own must look at **every** prop, also at functions. The real repair is a function that does not need the old cart: `setCart((cart) => [...cart, dish])`. Then I can keep it the same with `useCallback`, or leave that to the React Compiler, and delete the comparison.

### And then they ask: when is a comparison of your own a good idea?

Rarely. For example when a chart gets a new array every time, and comparing the points is much cheaper than drawing. I would measure that before and after, and write down why it is there.

## In Strict Mode, some of these lines appear twice. Which ones, and why not the others?

[[strict-mode]]

```tsx run
import { StrictMode, useEffect, useState } from 'react'

function Cart() {
  const [lunches, setLunches] = useState(() => {
    console.log('first state')
    return 1
  })
  console.log('render', lunches)

  useEffect(() => {
    console.log('effect')
    return () => console.log('cleanup')
  }, [])

  function add() {
    console.log('handler')
    setLunches((n) => {
      console.log('updater')
      return n + 1
    })
  }
  return <button onClick={add}>Add</button>
}

export default function App() {
  const [open, setOpen] = useState(false)
  return open ? (
    <StrictMode>
      <Cart />
    </StrictMode>
  ) : (
    <button onClick={() => setOpen(true)}>
      Open the cart
    </button>
  )
}
```

```console
(click "Open the cart")
first state
first state
render 1
render 1
effect
cleanup
effect
(click "Add")
handler
updater
updater
render 2
render 2
```

Twice: everything that has to be **pure**. That is the component itself, the function for the first state, and the updater. If the second call gives another result, or changes something outside, you see it at once.

The effect may do something outside, so it gets a different test: start, clean up, start again. It has to survive that. The handler runs once, because a click is allowed to have consequences. Nobody wants to order two lunches with one click.

### And then they ask: is the page slower for customers because of this?

No. All of it happens only during development. In the build for production, Strict Mode does nothing.

## A card moves from one column to another, and its text is gone, although the key is the same. Why?

[[keys]]

The card has the same key in both columns. What does the console say when it moves?

```tsx run
import { useEffect, useState } from 'react'

function Card({ name }: { name: string }) {
  const [note, setNote] = useState('')
  useEffect(() => {
    console.log('the card appears')
    return () => console.log('the card goes')
  }, [])
  return (
    <label className="card">
      {name}{' '}
      <input
        value={note}
        onChange={(event) => setNote(event.target.value)}
      />
    </label>
  )
}

export default function App() {
  const [done, setDone] = useState(false)
  const card = <Card key="thali" name="Paneer thali" />
  return (
    <>
      <button onClick={() => setDone(!done)}>Move</button>
      <section>
        <h2>To do</h2>
        {!done && card}
      </section>
      <section>
        <h2>Done</h2>
        {done && card}
      </section>
    </>
  )
}
```

```console
the card appears
(click "Move")
the card goes
the card appears
```

```traps
(nothing)
```

A key counts only among the children of one parent. React compares the old and the new children of each `<section>` separately. In the first one a child is missing, so it is removed, together with its state. In the second one there is a new child. React never asks whether the two belong together.

I see two ways out. The text moves up into a state above both columns, under the id of the card. Or all cards are children of **one** parent, and CSS puts them into columns, for example with `grid-column`. Then a move is only a change of style, and everything inside the card survives.

### And then they ask: does `<Activity>` help here?

No. It keeps the state of a component that becomes invisible and stays at its place. A card that moves to another parent is a different component for React.

# Effects and refs

## Parent and child both have layout effects and effects. In which order do the lines appear?

[[lifecycle]]

```tsx run
import { useEffect, useLayoutEffect, useState } from 'react'

function useLife(name: string) {
  useLayoutEffect(() => {
    console.log(name, 'layout effect')
    return () => console.log(name, 'layout cleanup')
  })
  useEffect(() => {
    console.log(name, 'effect')
    return () => console.log(name, 'cleanup')
  })
}

function Child() {
  console.log('child renders')
  useLife('child')
  return <p>Child</p>
}

export default function App() {
  const [n, setN] = useState(0)
  console.log('parent renders')
  useLife('parent')
  return (
    <>
      <button onClick={() => setN(n + 1)}>Again</button>
      <Child />
    </>
  )
}
```

```console
parent renders
child renders
child layout effect
parent layout effect
child effect
parent effect
(click "Again")
parent renders
child renders
child layout cleanup
parent layout cleanup
child layout effect
parent layout effect
child cleanup
parent cleanup
child effect
parent effect
```

Rendering goes from the outside to the inside, because the parent has to say which children there are. Everything after that goes from the inside to the outside. When an effect of the parent runs, its children are complete.

After the click, two things are worth saying out loud. React first cleans up **everywhere**, and only then starts the new effects. So the cleanup of the parent runs before the new effect of the child. And all layout effects are finished before the first ordinary effect begins.

### And then they ask: the parent creates a map in its effect. Can the child use it in its own effect?

Not at the start, because the effect of the child runs first. The parent should keep the map in a state and render the child when it is there. Then the order does not matter any more.

## This `ref` is a function. How often does React call it?

[[refs]]

```tsx run
import { useState } from 'react'

export default function App() {
  const [n, setN] = useState(0)
  return (
    <>
      <p
        ref={(node) => {
          console.log('got', node?.tagName)
          return () => console.log('cleanup')
        }}
      >
        {n}
      </p>
      <button onClick={() => setN(n + 1)}>Again</button>
    </>
  )
}
```

```console
got P
(click "Again")
cleanup
got P
```

```traps
got undefined
(nothing)
```

Once for every render. The arrow function in the JSX is a new one each time, and React only sees that the ref is a different one. So it cleans up after the old function and gives the element to the new one, although nothing has happened to the `<p>`.

For a line in the console that is harmless. If the function starts a `ResizeObserver` or draws a map, it starts again with each render. Then the function has to stay the same: I define it outside of the component, or wrap it in `useCallback`. The React Compiler does that by itself.

### And then they ask: what happens without the `return`?

Then React calls the function once more, with `null`, when the element goes. That is the older way, and it still works. TypeScript complains about a short form such as `ref={(node) => (box = node)}`, because it returns something by accident.

## The subscription starts in `useMemo`, and the page works. What is wrong with it?

[[effects]]

This component subscribes in `useMemo`. What does the console say when somebody closes and opens it again?

```tsx run
import { useMemo, useState } from 'react'

const listeners = new Set<() => void>()
const kitchen = {
  listen(callback: () => void) {
    listeners.add(callback)
    console.log(listeners.size, 'listening')
    return () => listeners.delete(callback)
  },
}

function Status() {
  useMemo(() => kitchen.listen(() => {}), [])
  return <p>The kitchen is open.</p>
}

export default function App() {
  const [open, setOpen] = useState(true)
  return (
    <>
      <button onClick={() => setOpen(!open)}>
        Open or close
      </button>
      {open && <Status />}
    </>
  )
}
```

```console
1 listening
(click "Open or close")
(click "Open or close")
2 listening
(click "Open or close")
(click "Open or close")
3 listening
```

```traps
0 listening
(nothing)
```

Nobody ever unsubscribes. Each visit leaves a listener behind, and in the evening the tab is slow. `useMemo` is a cache for calculations, and it has no moment for cleaning up.

It also runs **while rendering**. React may render without ever showing the result, for example when a transition is interrupted. Then there would be a subscription without a component. Everything that touches the outside belongs in an effect, which starts after the page has changed and returns its own end: `useEffect(() => kitchen.listen(show), [])`.

### And then they ask: when is it right to start something outside of an effect?

When it belongs to an event, in its handler. And when it belongs to the whole app and not to a component, such as error reporting. That starts once, in the file that calls `createRoot`.

## The search is debounced, and still the server gets a request for every letter. Why?

[[custom-hooks]]

The search is debounced. Which requests does the server get?

```tsx run
import { useState } from 'react'

function debounce(work: (text: string) => void, ms: number) {
  let timer: ReturnType<typeof setTimeout>
  return (text: string) => {
    clearTimeout(timer)
    timer = setTimeout(() => work(text), ms)
  }
}

export default function App() {
  const [text, setText] = useState('')
  const search = debounce(
    (text) => console.log(`GET /dishes?q=${text}`),
    300,
  )

  return (
    <input
      aria-label="Search"
      value={text}
      onChange={(event) => {
        setText(event.target.value)
        search(event.target.value)
      }}
    />
  )
}
```

```console
(type "idl")
(1 second later)
GET /dishes?q=i
GET /dishes?q=id
GET /dishes?q=idl
```

```traps
(nothing)
```

Every letter sets the state, so `App` runs again and calls `debounce` again. The new function has a `timer` of its own, and it is empty. `clearTimeout` never finds the timer of the letter before.

There must be **one** debounced function for the whole life of the component: `const [search] = useState(() => debounce(ask, 300))`. Or I turn it around. The text is a state, and an effect with a cleanup waits for a pause:

```tsx
useEffect(() => {
  const timer = setTimeout(() => ask(text), 300)
  return () => clearTimeout(timer)
}, [text])
```

### And then they ask: does the debounce protect you from old answers?

No. It makes requests rarer, but two can still be on their way, and the older one can arrive last. I also cancel the old request, or ignore its answer.

# Transitions

## One click sets two states, one of them in a transition. What does the component render?

[[transitions]]

```tsx run
import { startTransition, useState } from 'react'

export default function App() {
  const [tab, setTab] = useState('menu')
  const [list, setList] = useState('menu')
  console.log(`tab: ${tab}, list: ${list}`)

  function open() {
    startTransition(() => setList('orders'))
    setTab('orders')
  }

  return <button onClick={open}>Orders</button>
}
```

```console
tab: menu, list: menu
(click "Orders")
tab: orders, list: menu
tab: orders, list: orders
```

```traps
tab: menu, list: orders
```

Two renders, and between them a state in which the two do not match. That is intended. The tab is urgent, so React shows it at once, with the old list. The transition is a second render in the background. If it takes long, the page stays usable, and another click can interrupt it.

The order of the two lines in the handler does not matter. What counts is the priority, not the position.

### And then they ask: and without `startTransition`?

Then there is one render with both values. React collects all updates of a handler. Since version 18 it also does this after an `await` and in a timer.

## `useDeferredValue` gets an object. Why does every click render twice?

[[transitions]]

`useDeferredValue` gets an object. What does the console say after a click?

```tsx run
import { useDeferredValue, useState } from 'react'

export default function App() {
  const [bell, setBell] = useState(0)
  const filter = { diet: 'veg' }
  const later = useDeferredValue(filter)
  console.log(
    'render',
    bell,
    later === filter ? 'up to date' : 'behind',
  )

  return (
    <button onClick={() => setBell(bell + 1)}>Ring</button>
  )
}
```

```console
render 0 up to date
(click "Ring")
render 1 behind
render 1 up to date
```

```traps
render 0 behind
(nothing)
```

`useDeferredValue` compares with `Object.is`. The object is written inside the component, so each render makes a new one. For React this is a new value: first it renders with the old one, and then once more in the background with the new one. The bell has nothing to do with the filter, and still the slow list behind it starts its work.

So I pass a text or a number, or an object that was made outside of the render, such as one from a state. The React Compiler would keep this object by itself.

### And then they ask: how is that different from `debounce`?

There is no fixed waiting time. On a fast computer the second render comes at once, and on a slow one it can be interrupted by the next letter. But it saves only rendering. For fewer requests I still need a debounce.

## An async transition sets the status before and after `await`. Which status do you see, and when?

[[transitions]]

```tsx run
import { useState, useTransition } from 'react'

const save = () =>
  new Promise((done) => setTimeout(done, 500))

export default function App() {
  const [isPending, startTransition] = useTransition()
  const [status, setStatus] = useState('new')
  console.log(status, isPending ? '(pending)' : '(ready)')

  function order() {
    startTransition(async () => {
      setStatus('sending')
      await save()
      setStatus('saved')
    })
  }

  return <button onClick={order}>Order</button>
}
```

```console
new (ready)
(click "Order")
new (pending)
(1 second later)
saved (pending)
saved (ready)
```

```traps
sending (pending)
sending (ready)
(nothing)
```

"sending" never appears. All updates of a transition are shown together, when the action is finished. By then "saved" has long replaced it.

The second surprise is "saved (pending)". After an `await`, React no longer knows that we are inside a transition, because JavaScript has no way to tell it. So `setStatus('saved')` is an ordinary, urgent update, and it is on the page before the action ends. The docs name this as a known limitation. The cure is another `startTransition` around everything after the `await`.

### And then they ask: how do you show "sending" at once?

With `isPending`, which is made for this. If it has to be a value of my own, I use `useOptimistic`, or I set the state before `startTransition`.

## The value of a field is set in `startTransition`, and letters get lost. Why?

[[forms]]

The value of a field is set in `startTransition`. What does the console say after the first letter?

```tsx run
import {
  startTransition,
  useState,
  type ChangeEvent,
} from 'react'

export default function App() {
  const [city, setCity] = useState('')
  console.log(`render "${city}"`)

  function change(event: ChangeEvent<HTMLInputElement>) {
    const field = event.currentTarget
    startTransition(() => setCity(field.value))
    queueMicrotask(() =>
      console.log(`the field shows "${field.value}"`),
    )
  }

  return (
    <input aria-label="City" value={city} onChange={change} />
  )
}
```

```console
render ""
(type "P")
the field shows ""
render "P"
```

```traps
the field shows "P"
```

`value={city}` is a promise: the field shows the state. A transition says that the state may change later. So after the event the state is still the old one, and React puts the old text back into the field. The letter appears only when the transition is finished. If the page is slow and the next letter comes first, it is added to the old text, and one letter is lost.

The state of a controlled field must be urgent. What may wait is the slow part that depends on it.

### And then they ask: how do you keep typing fast, if a slow list depends on the text?

I keep the text in an ordinary state and pass the list `useDeferredValue(text)`. The list has to be wrapped in `memo`, or compiled by the React Compiler. Otherwise it renders with every letter anyway.

## The heart turns red, then grey, then red again. Where does the flicker come from?

[[actions]]

The heart is red at once. What does the console say until the server has answered?

```tsx run
import {
  startTransition,
  useOptimistic,
  useState,
} from 'react'

let onTheServer = false
const wait = () =>
  new Promise((done) => setTimeout(done, 400))
async function saveHeart() {
  await wait()
  onTheServer = true
}
async function loadHeart() {
  await wait()
  return onTheServer
}

export default function App() {
  const [liked, setLiked] = useState(false)
  const [shown, showNow] = useOptimistic(liked)
  console.log(shown ? 'red' : 'grey')

  function like() {
    startTransition(async () => {
      showNow(true)
      await saveHeart()
      loadHeart().then(setLiked) // nobody waits for this
    })
  }

  return (
    <button onClick={like}>{shown ? '❤️' : '🤍'} Like</button>
  )
}
```

```console
grey
(click "🤍 Like")
red
(0.5 seconds later)
grey
(0.5 seconds later)
red
```

```traps
(nothing)
```

An optimistic value lives exactly as long as its action. The action ends after `saveHeart`, and at this moment React goes back to the real state. That one is still `false`, because the fresh value is only on its way.

The action must include everything until the truth has arrived: `const fresh = await loadHeart()`, and then `startTransition(() => setLiked(fresh))`. Then the optimistic value is replaced by the same real one, and nobody sees the change.

### And then they ask: and if saving fails?

Then the action ends as well, and the heart goes grey by itself. I do not have to undo anything. But people need a reason, so I catch the error in the action and show a message with a way to try again.

# Waiting and failing

## The promise is kept with `useMemo`. Why does the page still load for ever?

[[suspense]]

The promise is kept with `useMemo`. How many requests does the page send?

```tsx run
import { Suspense, use, useMemo } from 'react'

let requests = 0
function loadDish() {
  console.log('request', ++requests)
  return new Promise<string>((done) =>
    setTimeout(() => done('Idli sambar'), 900),
  )
}

function Dish() {
  const promise = useMemo(() => loadDish(), [])
  return <h1>{use(promise)}</h1>
}

export default function App() {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <Dish />
    </Suspense>
  )
}
```

```console
request 1
request 2
(1 second later)
request 3
…
```

```traps
(nothing)
```

`useMemo`, `useState` and `useRef` belong to a component that is on the page. `Dish` has never been there. It started, waited, and React threw this first attempt away, together with everything that it had remembered. When the answer arrives, `Dish` starts from the beginning, makes a new promise, and waits again.

There are even two requests at the start. As soon as the loading text is on the page, React 19 tries the waiting part once more in the background, so that everything else in it can begin to load. By then, this component has already forgotten its first request.

So the promise has to live further up. A component **above** the `Suspense` creates it and passes it down as a prop. Or it is in a cache outside of React, as in a router or a query library.

### And then they ask: what happens if a component waits that is already on the page?

Then it keeps its state. React hides it, shows the fallback, and brings it back later with everything in it. Within a transition, not even the fallback appears, because the old content stays until the new one is ready.

## Both buttons load the next dish. Why does only one of them show the loading text?

[[suspense]]

Both buttons load the next dish. When does the loading text appear?

```tsx run
import {
  startTransition,
  Suspense,
  use,
  useEffect,
  useState,
} from 'react'

const cache = new Map<number, Promise<string>>()
function load(id: number) {
  if (!cache.has(id))
    cache.set(
      id,
      new Promise((done) =>
        setTimeout(() => done(`dish ${id}`), 500),
      ),
    )
  return cache.get(id)!
}

function Dish({ id }: { id: number }) {
  const name = use(load(id))
  useEffect(() => console.log('shows', name), [name])
  return <h1>{name}</h1>
}

function Loading() {
  useEffect(() => console.log('shows the loading text'), [])
  return <p>Loading…</p>
}

export default function App() {
  const [id, setId] = useState(1)
  return (
    <>
      <div className="row">
        <button onClick={() => setId(id + 1)}>Next</button>
        <button
          onClick={() => startTransition(() => setId(id + 1))}
        >
          Next, calmly
        </button>
      </div>
      <Suspense fallback={<Loading />}>
        <Dish id={id} />
      </Suspense>
    </>
  )
}
```

```console
shows the loading text
(1 second later)
shows dish 1
(click "Next")
shows the loading text
(1 second later)
shows dish 2
(click "Next, calmly")
(nothing)
(1 second later)
shows dish 3
```

An ordinary update is urgent. React must show something at once, the new dish is not there, so it shows the fallback, and the old dish disappears. A transition is allowed to wait. React knows that something useful is on the page, and leaves it there until the new dish is complete.

For moving through a list, the calm way is nearly always better. I would also show that something is happening, with `isPending` from `useTransition`. Otherwise people click again.

### And then they ask: when do you want the loading text, even in a transition?

When the old content would be misleading, for example the profile of another person. Then the boundary gets a key, `<Suspense key={id}>`. For React this is a new boundary, and a new one shows its fallback at once.

## A component throws. How often does it run, and what comes first: the message or the report?

[[error-boundaries]]

```tsx run
import { Component, type ReactNode } from 'react'

class Boundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    console.log('boundary: choose the message')
    return { failed: true }
  }
  override componentDidCatch(error: Error) {
    console.log('boundary: report', error.message)
  }
  override render() {
    return this.state.failed ? (
      <p role="alert">The menu is not available.</p>
    ) : (
      this.props.children
    )
  }
}

function Menu(): ReactNode {
  console.log('Menu renders')
  throw new Error('no prices')
}

export default function App() {
  return (
    <Boundary>
      <Menu />
    </Boundary>
  )
}
```

```console
Menu renders
boundary: choose the message
Menu renders
boundary: choose the message
boundary: report no prices
```

```traps
(nothing)
```

Everything runs twice, and only then does the page change. When a component throws, React does not believe it at first. The error could come from data that changed during an interrupted render. So it tries again from the start, this time in one piece. If that fails as well, the message goes onto the page.

The report comes last and only once, because `componentDidCatch` runs after the page has changed. That is why there are two methods. `getDerivedStateFromError` belongs to rendering, may run several times, and has to be pure. A message to the monitoring belongs in `componentDidCatch`, or in `onCaughtError` of `createRoot`. During development, React also writes a long red message of its own just before the report. I left it out here.

### And then they ask: is Strict Mode the reason for the second call?

No. It is not even switched on here, and in production React tries again as well. There the component can run even more often, because React also calls it to describe the place of the error. So a render must not have consequences. A counter in it would count each failure several times.

## "Try again" brings back the same error at once, and no request is sent. Why?

[[error-boundaries]]

The first request fails. What does the console say after "Try again"?

```tsx run
import {
  Component,
  Suspense,
  use,
  type ReactNode,
} from 'react'

let calls = 0
async function ask(path: string) {
  console.log('GET', path)
  await new Promise((done) => setTimeout(done, 300))
  if (++calls === 1) throw new Error('503')
  return 'Paneer thali'
}

const cache = new Map<string, Promise<string>>()
function load(path: string) {
  if (!cache.has(path)) cache.set(path, ask(path))
  return cache.get(path)!
}

class Boundary extends Component<
  { children: ReactNode },
  { error?: Error }
> {
  state: { error?: Error } = {}
  static getDerivedStateFromError = (error: Error) => ({
    error,
  })
  override componentDidCatch(error: Error) {
    console.log('failed with', error.message)
  }
  override render() {
    if (!this.state.error) return this.props.children
    return (
      <button
        onClick={() => this.setState({ error: undefined })}
      >
        Try again
      </button>
    )
  }
}

function Dish() {
  return <h1>{use(load('/today'))}</h1>
}

export default function App() {
  return (
    <Boundary>
      <Suspense fallback={<p>Loading…</p>}>
        <Dish />
      </Suspense>
    </Boundary>
  )
}
```

```console
GET /today
(1 second later)
failed with 503
(click "Try again")
failed with 503
```

```traps
(nothing)
```

The button resets the boundary, and `Dish` renders again. But the cache still holds the old promise, and that one has failed for good. A promise never changes its result. So `use` throws the same error once more, before any request could start.

Two things belong to a second attempt: reset the boundary **and** throw away the failed promise. I do both in the click, `cache.delete('/today')` and then `setState`. A query library offers the same as a reset of its errors.

There is a trap. If the cache forgets every failure by itself, the button never appears. React looks into the cache once more, gets a new request, and waits again. As long as the server is down, the page says "Loading…".

### And then they ask: should the app try again by itself?

For reading, yes: two or three times, with a growing pause, and only for errors that can go away, such as a 503 or a lost connection. Not for a 404. For an order I am careful, because the first attempt may have arrived. Then the request needs a key by which the server recognises it.

# Stores, routes and the server

## This store sends the page into an endless loop. What is wrong with it?

[[state-tools]]

The component reads the open orders from this store. What does the console say?

```tsx run
import { useSyncExternalStore } from 'react'

let orders = [
  { id: 1, open: true },
  { id: 2, open: false },
]
const listeners = new Set<() => void>()

const store = {
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  getOpen: () => orders.filter((order) => order.open),
}

export default function App() {
  const open = useSyncExternalStore(
    store.subscribe,
    store.getOpen,
  )
  return <p>{open.length} open</p>
}
```

```console
Uncaught Error: Maximum update depth exceeded
```

```traps
Uncaught Error: Too many re-renders
(nothing)
```

React asks the store for a snapshot, renders, and asks again to see whether something has changed in the meantime. `filter` builds a new list every time, so the answer is always "yes", and React starts again. During development it even names the reason: "The result of getSnapshot should be cached to avoid an infinite loop".

A snapshot has to be the same object as long as the data is the same. So the store returns `orders` itself, and the component filters while it renders. If the filtered list has to come from the store, the store calculates it when an order changes, and keeps it.

### And then they ask: what is the third argument of this Hook for?

It gives the value for the server and for the first render in the browser. The server has no `localStorage` and no window, so both sides must begin with the same value. Without it, rendering on the server fails.

## An order is deleted. Why does its row still ask the store for it, and why does nothing crash?

[[redux-async]]

An order is deleted, and its row goes with it. What does the console say?

```tsx run
import {
  configureStore,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit'
import {
  Provider,
  useDispatch,
  useSelector,
} from 'react-redux'

const orders = createSlice({
  name: 'orders',
  initialState: {
    ids: [1, 2],
    byId: {
      1: { dish: 'Thali' },
      2: { dish: 'Idli' },
    } as Record<number, { dish: string }>,
  },
  reducers: {
    deleted(state, { payload }: PayloadAction<number>) {
      state.ids = state.ids.filter((id) => id !== payload)
      delete state.byId[payload]
    },
  },
})
const store = configureStore({ reducer: orders.reducer })
type State = ReturnType<typeof store.getState>

function Row({ id }: { id: number }) {
  const dish = useSelector((state: State) => {
    if (!state.byId[id])
      console.log('row', id, 'asks for an order that is gone')
    return state.byId[id]!.dish
  })
  return <li>{dish}</li>
}

export default function App() {
  return (
    <Provider store={store}>
      <List />
    </Provider>
  )
}

function List() {
  const ids = useSelector((state: State) => state.ids)
  const dispatch = useDispatch()
  return (
    <>
      <ul>
        {ids.map((id) => (
          <Row key={id} id={id} />
        ))}
      </ul>
      <button
        onClick={() => dispatch(orders.actions.deleted(2))}
      >
        Delete the idli
      </button>
    </>
  )
}
```

```console
(click "Delete the idli")
row 2 asks for an order that is gone
(nothing)
```

```traps
row 1 asks for an order that is gone
Uncaught TypeError: Cannot read properties of undefined (reading 'dish')
```

Every `useSelector` listens to the store by itself. After the change, all selectors run once, to find out which components have to render. At this moment the old list is still on the page, and with it the row of order 2. So its selector looks for an order that is gone, and reading `dish` from `undefined` throws.

Nobody sees this error. React catches it during the check and takes it for "something is different here". Then it renders from the outside to the inside. The list comes first, without the row, so the selector never runs again.

This has a name, the **zombie child**: a component that is still listening, although its parent is about to remove it. I do not rely on the rescue, and write selectors that can live without the order: `state.byId[id]?.dish`.

### And then they ask: the invoices in another slice still point at this order. What do you do?

That slice listens to the same action, with `extraReducers` and `orders.actions.deleted`. One action, and every slice does its own part, all in a single change of the store. That is why an action should say what has happened, and not what somebody should set.

## Somebody has written half a review and clicks on "Menu". How do you protect the text?

[[route-data]]

Somebody has written "Good" and clicks on "Menu". What does the blocker say?

```tsx run
import { useEffect, useState } from 'react'
import {
  createMemoryRouter,
  Link,
  RouterProvider,
  useBlocker,
} from 'react-router'

function Review() {
  const [text, setText] = useState('')
  const blocker = useBlocker(text !== '')
  useEffect(() => console.log(blocker.state), [blocker.state])

  return (
    <>
      <input
        aria-label="Review"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />{' '}
      <Link to="/menu">Menu</Link>
      {blocker.state === 'blocked' && (
        <p role="alert">
          Your review is not sent.{' '}
          <button onClick={() => blocker.reset()}>
            Stay
          </button>{' '}
          <button onClick={() => blocker.proceed()}>
            Leave
          </button>
        </p>
      )}
    </>
  )
}

const router = createMemoryRouter([
  { path: '/', Component: Review },
  { path: '/menu', element: <h1>Menu</h1> },
])

export default function App() {
  return <RouterProvider router={router} />
}
```

```console
unblocked
(type "Good")
(click "Menu")
blocked
(click "Stay")
unblocked
```

```traps
proceeding
(nothing)
```

Inside the app, the router can hold a navigation back. `useBlocker` says when, and the page asks. It also works for the Back button, but only with a data router.

It knows nothing about closing the tab or a reload. For that there is the event `beforeunload`. The browser then shows its own question, whose text I cannot choose, and on phones the event often does not come at all.

So the question is only the second line of defence. The first one is to save the draft while somebody types, for example in `sessionStorage`. Then there is nothing to lose, and nobody has to be asked.

### And then they ask: what must you not forget?

To switch the blocker off after sending. Otherwise the app asks "Leave without sending?" right after the review was sent.

## The search word is in the address. After Back, the list is right, but the field shows the old word. Why?

[[routes]]

The search word is in the address. What do the list and the field show after Back?

```tsx run
import { useState } from 'react'
import {
  MemoryRouter,
  useNavigate,
  useSearchParams,
} from 'react-router'

function Search() {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const query = params.get('q') ?? ''
  const [text, setText] = useState(query)
  console.log(`list for "${query}", field "${text}"`)

  return (
    <>
      <div className="row">
        <input
          aria-label="Dish"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <button onClick={() => setParams({ q: text })}>
          Search
        </button>
      </div>
      <button className="quiet" onClick={() => navigate(-1)}>
        Back
      </button>
    </>
  )
}

export default function App() {
  return (
    <MemoryRouter>
      <Search />
    </MemoryRouter>
  )
}
```

```console
list for "", field ""
(type "i")
list for "", field "i"
(click "Search")
list for "i", field "i"
(click "Back")
list for "", field "i"
```

```traps
list for "i", field ""
```

There are two truths. The list reads the address. The field has a copy of it, and `useState(query)` makes this copy only once, when the component appears. Back changes the address, and nobody tells the copy.

The field needs its own state, because the address changes only with the button. But if the address changes, the state must start again. The short way is a component for the field with a key, `<Field key={query} start={query} />`. The price is a new input, so somebody who has just pressed Enter loses the focus. If that hurts, I compare while rendering:

```tsx
const [seen, setSeen] = useState(query)
if (query !== seen) {
  setSeen(query)
  setText(query)
}
```

### And then they ask: why not write every letter into the address, and delete the state?

For filters with a click I do exactly that, and one truth is enough. With text there are two traps. Every letter becomes a step for the Back button, so it needs `{ replace: true }`. And React Router changes the page in a transition, so a field that takes its `value` from the address loses letters when somebody types fast. So the text stays in a state, and the address follows after a short pause.

## Two parts of a page come from the server separately. A click on the label "Email" jumps into the search field. Why?

[[accessibility]]

Two parts of a page come from the server separately. Which ids do their fields get?

```tsx run
import { useId } from 'react'
import { renderToString } from 'react-dom/server'

function Field({ label }: { label: string }) {
  const id = useId()
  console.log(label, id)
  return (
    <p>
      <label htmlFor={id}>{label}</label> <input id={id} />
    </p>
  )
}

// Two islands: each one is an app of its own.
const search = renderToString(<Field label="Search" />)
const newsletter = renderToString(<Field label="Email" />)

export default function App() {
  return (
    <>
      <div
        className="card"
        dangerouslySetInnerHTML={{ __html: search }}
      />
      <div
        className="card"
        dangerouslySetInnerHTML={{ __html: newsletter }}
      />
    </>
  )
}
```

```console
Search _R_0_
Email _R_0_
```

```traps
Search _R_1_
Email _R_1_
```

`useId` makes the id from the place of the component in its tree. That is on purpose: the server and the browser calculate it separately and must come to the same result. But both islands begin their own tree, so both begin with the same id. Then it exists twice on the page, and a label always finds the first one.

Every root needs a name of its own: `renderToString(<Field />, { identifierPrefix: 'mail-' })`, and exactly the same prefix in `hydrateRoot`. Otherwise the ids do not match any more when React starts.

### And then they ask: may you use `useId` for the keys of a list?

No. A key has to belong to the data. `useId` belongs to a component, so an id says nothing about which dish is in the row. And I cannot call a Hook inside of `map`.

## Somebody clicks a button before React has started. What happens to this click?

[[server-rendering]]

```js run
import { useEffect } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'

function AddButton() {
  useEffect(() => console.log('React has started'), [])
  return (
    <button onClick={() => console.log('added')}>Add</button>
  )
}

const root = document.getElementById('root')
// The page from the server.
root.innerHTML = renderToString(<AddButton />)
const button = root.querySelector('button')

button.click() // the first click
hydrateRoot(root, <AddButton />)
console.log('hydrateRoot was called')
button.click() // the second click
```

```console
hydrateRoot was called
React has started
added
```

The first click is lost. The button is only HTML, and nobody listens. The second one arrives, although React had not even looked at the button. From `hydrateRoot` on, React listens at the root. If a click hits a part that is not hydrated yet, React does this part first, at once, and then runs the handler.

So the dangerous time is the one before `hydrateRoot`. I make it short with less JavaScript. And I use elements that work without it: a link, or a form with a real address. If a part still waits for its code inside a `Suspense`, the click on it is lost as well.

### And then they ask: would you show the button as disabled until React has started?

Rarely. It looks broken, and a screen reader says "unavailable". For most buttons the gap is a fraction of a second. For the one that matters, such as "Order", I build a form that the server understands without any JavaScript.
