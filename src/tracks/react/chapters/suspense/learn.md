# Suspense: one plan for all the waiting

If each component has its own spinner, a page blinks like a Christmas tree, and the content jumps around. **Suspense** lets you design the loading of a whole area in one place.

## The concept

Waiting belongs to the **design of the page**, not to each piece of data. When a page loads, somebody must decide what appears first, what appears together, and what may come later. With a spinner in each component nobody decides, and the page puts itself together by chance.

Suspense gives this decision a place. You draw a boundary around an area and say: "Show this instead, until everything inside is ready."

## What you will learn

- What it means when a component suspends
- How to design the order in which a page appears
- What `use` does, and why the promise must come from outside
- How Suspense, transitions and error boundaries share the work

## In plain JavaScript

```js run
const root = document.getElementById('root')
root.innerHTML = `
  <h3>Dishes</h3><div id="dishes">Loading…</div>
  <h3>Offers</h3><div id="offers">Loading…</div>`
const later = (html, ms) => new Promise((done) => setTimeout(() => done(html), ms))
const fill = (id) => (html) => { document.getElementById(id).innerHTML = html }

later('<button>Two lunches, one price</button>', 1000).then(fill('offers'))
later('<p class="card">Paneer thali</p><p class="card">Curd rice</p><p class="card">Dal tadka</p>', 2200)
  .then(fill('dishes'))
```

Press "Reset" to see it again. The offer appears first, and just when you want to press it, the dishes push it down. To show both together you would write `Promise.all` around them. But then one function has to know both parts. Whoever adds a third part must find that function and change it.

## How React solves it

Each component says for itself: "I am not ready." The boundary collects these signals. The parts do not know each other, and the boundary does not know what they are waiting for. If somebody adds a third part tomorrow, it simply joins in.

Under the hood it works like this. When a component reads a promise that is not finished, React stops this component, remembers the promise, and shows the fallback. When the promise is done, React calls the component again from the beginning. This time the value is there.

## A component can say "not yet"

Normally a component returns JSX. With Suspense it can also say: "I cannot render yet, I am waiting." We say that it **suspends**. React then looks for the closest `<Suspense>` above and shows its `fallback`. When the data is there, React tries again.

The component itself has no `isLoading` any more. It is written as if the data were already there.

```tsx run
import { Suspense, use } from 'react'

const later = <T,>(value: T, ms: number) => new Promise<T>((done) => setTimeout(() => done(value), ms))
const chefPromise = later({ name: 'Asha', city: 'Pune' }, 1500) // created once, outside

function Chef() {
  const chef = use(chefPromise)
  return <p className="card">{chef.name} cooks in {chef.city}.</p>
}

export default function App() {
  return (
    <>
      <h1>Today</h1>
      <Suspense fallback={<div className="skeleton" />}>
        <Chef />
      </Suspense>
    </>
  )
}
```

The heading appears at once. Only the part inside the boundary waits.

## What can activate it?

- `lazy` components, as in chapter [[lazy]].
- Reading a promise with `use`.
- Frameworks and libraries that support it, such as Next.js or TanStack Query.

Fetching in an **effect** does not. Suspense cannot see it.

## `use` needs the same promise each time

`use(promise)` reads the result. If you create the promise inside the component, every render starts a new request and waits for it. The result is a loading screen that never ends.

So the promise must come from **outside**: a cache, a loader, a Server Component, or a parent that keeps it. `use` is also special in another way: unlike other Hooks, you may call it inside an `if`.

## Boundaries are a design decision

Everything inside one boundary appears **together**. Think of a dinner. You can bring all plates at once, or the starter first. That is a decision for the guests, not for the kitchen.

- **One boundary around two parts:** they appear at the same moment.
- **Two boundaries side by side:** each appears when it is ready.
- **One inside another:** first the outer content, then the inner.

```tsx run
import { Suspense, use, useState } from 'react'

const later = (text: string, ms: number) => new Promise<string>((done) => setTimeout(() => done(text), ms))
const start = () => ({ soup: later('Soup', 700), curry: later('Curry', 1800), sweet: later('Gulab jamun', 3000) })

const Plate = ({ from }: { from: Promise<string> }) => <p className="card">{use(from)}</p>
const Waiting = ({ text }: { text: string }) => <p className="muted">{text}</p>

export default function App() {
  const [meal, setMeal] = useState(start)
  return (
    <>
      <button onClick={() => setMeal(start())}>Serve again</button>
      <Suspense fallback={<Waiting text="The first plates are coming…" />}>
        <Plate from={meal.soup} />
        <Plate from={meal.curry} />
        <Suspense fallback={<Waiting text="The dessert needs a little longer…" />}>
          <Plate from={meal.sweet} />
        </Suspense>
      </Suspense>
    </>
  )
}
```

Soup and curry come together, although the soup was ready earlier. The dessert follows. Move `</Suspense>` around and find the order you like best.

Ask a designer: what must be there first? What may come later? Give the fallback the **size** of the real content, so that nothing jumps.

The picture compares three designs for a page with dishes, offers and reviews.

[picture]

## Do not hide what is already there

When a visible area suspends again, for example on another page of results, React shows the fallback and hides the old content. That feels like a step back. Wrap the update in a **transition**, and React keeps the old content until the new one is ready. Chapter [[transitions]] explains it.

## Waiting is not failing

Suspense only covers waiting. If the promise is rejected, the closest **error boundary** takes over. The two belong together: one for "not yet", one for "went wrong".

## When it goes wrong

- **It loads for ever.** You create the promise while rendering, so every attempt starts a new one. Create it outside, or use a library with a cache.
- **The whole page disappears and shows one big spinner.** The next boundary is too far up. Put one closer, or wrap the update in a transition.
- **The fallback never appears.** You load in an effect. Suspense only sees `use`, `lazy` and libraries that support it.
- **The second request starts only after the first has finished.** The child is not even created while its parent waits. Start all requests early, and read them later.

## Words to know

- **Suspend**: a component reports that it is not ready yet.
- **Boundary**: the closest `<Suspense>` above it.
- **Fallback**: what is shown in the meantime.
- **Skeleton**: a grey outline in the size of the real content.
- **Layout shift**: content jumps while the page is loading. Google measures it as CLS.

## Try it yourself

1. In the second React example, make all three plates appear together. Then make them appear one by one.
2. Give the fallbacks the height of the plates, so that nothing moves.
3. Wrap `setMeal` in `startTransition` and press "Serve again". What stays on the screen now?

## Recap

- A component suspends, and the closest boundary shows its fallback.
- Read promises with `use`, and create them outside rendering.
- What is inside one boundary appears together.
- Place boundaries where the design wants them, not around each component.
