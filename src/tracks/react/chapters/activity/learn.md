# Activity and View Transitions

Tabs, sidebars, steps of a form: parts of a page come and go all the time. Two components of React take care of the going. `<Activity>` decides what **stays** of a part that you cannot see. `<ViewTransition>` decides what the way **looks** like.

## The concept

A theatre has one stage and many scenes. When the kitchen is not needed any more, nobody burns it. It is pushed behind the stage, just as it is, with the half-full cup on the table. The lamps go out there, and the actors have a break. When the kitchen comes back, the cup is still half full.

That is `<Activity>`: **not visible, not running, but still there.**

And between the scenes, a good theatre does not simply switch the light off and on. The stage turns, and the audience sees how one picture becomes the next. That is `<ViewTransition>`.

## What you will learn

- Three ways to hide something, and what each of them keeps
- What exactly happens in a hidden part
- How to prepare a page before somebody opens it
- How to animate a change with one component, and why sometimes nothing moves

## In plain JavaScript

The browser can already do half of both. `hidden` takes something off the page without destroying it. And `document.startViewTransition` takes a photo of the page, lets you change it, and blends from the old photo to the new page.

```js run
const root = document.getElementById('root')
root.innerHTML = `
  <div class="row"><button>Menu</button><button>My note</button></div>
  <div class="card">Rajma chawal, still <b>40</b> portions</div>
  <div class="card" hidden><input aria-label="Note for the kitchen" placeholder="Note for the kitchen"></div>`

const pages = root.querySelectorAll('.card')
const portions = root.querySelector('b')

setInterval(() => {
  portions.textContent = Math.max(0, portions.textContent - 1)
  console.log('asked for the portions')
}, 1000)

root.querySelectorAll('button').forEach((button, open) => {
  button.onclick = () => document.startViewTransition(() => {
    pages.forEach((page, i) => { page.hidden = i !== open })
  })
})
```

Write a note, go to the menu, and come back. The note is still there, and the change is a soft one. But look into the console: the menu keeps asking for its portions, although nobody sees it. `hidden` only hides. It stops nothing.

## How React solves it

So far, you know one way in React: the condition. It stops everything, and it forgets everything. `<Activity>` is the way in between.

| | State | Elements | Effects |
| --- | --- | --- | --- |
| `{open && <Form />}` | gone | gone | stopped |
| `<div hidden={!open}>` | stays | stay | go on |
| `<Activity mode={open ? 'visible' : 'hidden'}>` | stays | stay | **stopped** |

```tsx run
import { Activity, useEffect, useState } from 'react'

function Tab({ name }: { name: string }) {
  const [clicks, setClicks] = useState(0)
  useEffect(() => {
    console.log(`${name}: connected`)
    return () => console.log(`${name}: disconnected`)
  }, [name])
  return (
    <div className="card row">
      <button onClick={() => setClicks(clicks + 1)}>{name}: {clicks} clicks</button>
      <input aria-label={`Text in ${name}`} placeholder="Write something" />
    </div>
  )
}

export default function App() {
  const [open, setOpen] = useState(true)
  return (
    <>
      <button className="quiet" onClick={() => setOpen(!open)}>{open ? 'Hide' : 'Show'}</button>
      <h3>With a condition</h3>
      {open && <Tab name="A" />}
      <h3>With Activity</h3>
      <Activity mode={open ? 'visible' : 'hidden'}><Tab name="B" /></Activity>
    </>
  )
}
```

Click a few times on both, write something, and then hide and show them. `B` has kept everything, also the text in the field, which React does not even know about. And still both have disconnected.

## Inside a hidden part

When something is hidden, React does the same as at the end of its life, with one exception:

1. It runs all cleanups, first of the layout effects, then of the effects, and it empties the refs.
2. It gives the elements `display: none`. It does **not** remove them, and it keeps the state.
3. If the props change, it still renders the hidden part, but only when nothing else is to do.

When it becomes visible again, the refs are filled and all effects start anew. So the rule of thumb is: think of a hidden part as **unmounted**. If your effects have good cleanups, as in chapter [[effect-life]], nothing can go wrong.

There is one exception that you must know. A `<video>` that disappears from the page falls silent. A hidden one goes on playing. The same is true for `<audio>` and `<iframe>`. They need a cleanup of their own:

```tsx
useLayoutEffect(() => {
  const video = ref.current
  return () => video.pause()
}, [])
```

## Prepare a page before it is needed

A part may also be hidden from the beginning. Then React renders it in the background, although nobody has asked for it yet:

```tsx
<Activity mode={tab === 'invoices' ? 'visible' : 'hidden'}>
  <Invoices />
</Activity>
```

If `Invoices` loads its code with `lazy` and its data with `use`, both are fetched in advance. When somebody opens the tab, it is simply there. Effects do not run before that. So data that is loaded in an effect is **not** prepared.

## The way from here to there

`<ViewTransition>` tells React: if something changes in here, show the way. React then takes care of the photos and of `startViewTransition`.

```tsx run
import { startTransition, useState, ViewTransition } from 'react'

const menu = [
  { name: 'Rajma chawal', price: 120 },
  { name: 'Vada pav', price: 60 },
  { name: 'Paneer thali', price: 190 },
  { name: 'Curd rice', price: 90 },
]

export default function App() {
  const [dishes, setDishes] = useState(menu)

  function sortBy(compare: (a: typeof menu[0], b: typeof menu[0]) => number) {
    startTransition(() => setDishes([...dishes].sort(compare)))
  }

  return (
    <>
      <div className="row">
        <button onClick={() => sortBy((a, b) => a.price - b.price)}>By price</button>
        <button onClick={() => sortBy((a, b) => a.name.localeCompare(b.name))}>By name</button>
      </div>
      {dishes.map((dish) => (
        <ViewTransition key={dish.name}>
          <div className="card row" style={{ marginTop: 8 }}><b>{dish.name}</b> ₹{dish.price}</div>
        </ViewTransition>
      ))}
    </>
  )
}
```

Every card glides to its new place. You have not written a single animation. React has noticed that the same component, with the same `key`, is somewhere else now.

Two things are necessary for it:

- **The change is a transition**: `startTransition`, `useDeferredValue`, or content that arrives in a `<Suspense>`. A normal `setState` is urgent, and there is no time for photos. You know this from chapter [[transitions]].
- **`<ViewTransition>` stands outside of the element**, not inside. For coming and going, no other element may stand around it.

The look is made with CSS. With `enter="slide"`, for example, you name a class of your own, and `name="dish-7"` lets a small picture in a list grow into the large one on the next page.

Whole pages work in the same way, because React Router changes the page in a transition. One `<ViewTransition>` around the `<Outlet />` of chapter [[routes]] is enough. With the Back button, React leaves the animation out, so that the browser can restore the scroll position.

Some people get sick from moving pages, and have told this to their system. React does not switch anything off for them. You have to do it, with `@media (prefers-reduced-motion: reduce)`.

[picture]

## When it goes wrong

- **The state is gone in spite of `<Activity>`.** Something further up was unmounted, and took it along. `<Activity>` has to stay in its place, and only its `mode` may change.
- **Music comes from nowhere.** A hidden video goes on playing. Pause it in a cleanup.
- **Nothing moves.** The change was not a transition, or the component stands inside of a `<div>` instead of around it.
- **"There are two `<ViewTransition name=…>` components with the same name mounted at the same time."** A name has to be unique on the whole page. Add the id.
- **The page gets heavier and heavier.** Everything that is hidden still needs memory. Keep only what people really come back to.

## Words to know

- **`<Activity>`**: hides a part, stops its effects, and keeps its state and its elements.
- **Pre-rendering**: rendering something before somebody sees it.
- **View transition**: the browser blends from a photo of the old page to the new one.
- **Shared element**: something that exists on both pages, and travels from one place to the other.

## Try it yourself

1. In the example with A and B, turn the condition into `<div hidden={!open}>`. What does the console say now?
2. In the example with the dishes, remove `startTransition`. What happens to the animation, and why?
3. Give the dishes the key `i` instead of `dish.name`. What do you see now when you sort?

## Recap

- A condition forgets everything. `hidden` stops nothing. `<Activity>` keeps the state and stops the effects.
- Think of a hidden part as unmounted, except for its state and its elements.
- `<ViewTransition>` animates changes that are transitions, and nothing else.
- Keep what people come back to, and let the rest go.
