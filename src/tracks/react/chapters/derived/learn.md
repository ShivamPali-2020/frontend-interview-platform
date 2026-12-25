# State structure: one fact, one place

Good state is **small**. Every extra state is a promise: "I will always keep this up to date." Each promise can be broken, and then the screen shows two truths. This chapter is about making fewer promises.

## The concept

Every fact has **one home**. Everything else is calculated from it. This is called a **single source of truth**.

You know it from a spreadsheet. You type the prices into the cells, and below them stands `=SUM(A1:A9)`. Nobody types the total by hand, because sooner or later it would be wrong. State is the cells. Whatever can be a formula should be a formula.

## What you will learn

- How to decide what is state and what is not
- Why two copies of one fact always end in a bug
- How one status replaces three booleans
- Why it is better to store an id than a whole object

## In plain JavaScript

This is not a problem of React. It happens in every language as soon as one fact is stored twice.

```js run
const root = document.getElementById('root')
const guests = ['Asha', 'Ravi', 'Meera']
let count = 3 // a copy of something that the list already knows

function draw() {
  root.innerHTML = `
    <h3>${count} guests</h3>
    <ul>${guests.map((guest) => `<li>${guest}</li>`).join('')}</ul>
    <button id="add">Add Kabir</button> <button id="remove" class="quiet">Remove the last</button>`
  document.getElementById('add').onclick = () => { guests.push('Kabir'); count++; draw() }
  document.getElementById('remove').onclick = () => { guests.pop(); draw() }
}
draw()
```

Remove a guest. The heading still says 3. Whoever wrote the second button did not know about `count`. In plain JavaScript the page itself is one more copy, so there are three places that can disagree.

## How React solves it

React makes the right way also the easy way. After each change it calls your component again anyway. A simple calculation in the body is therefore always up to date, and you never have to ask yourself **when** to calculate.

```tsx
const [guests, setGuests] = useState(['Asha', 'Ravi', 'Meera'])
const count = guests.length // done
```

Other libraries have a special tool for this, such as `computed` in Vue. In React a `const` is enough.

The picture shows a cart, first with a stored total and then with a calculated one.

[picture]

## Ask first: is it state at all?

Three questions remove most candidates.

- Does it stay the same over time? Then it is a constant.
- Does the parent pass it in? Then it is a prop.
- Can you **calculate** it from other state or props? Then it is not state.

A shop does not keep a separate notebook with "number of boxes on the shelf" if it can simply look at the shelf.

## Calculate during rendering

```tsx run
import { useState } from 'react'

const dishes = [
  { id: 1, name: 'Paneer thali', veg: true },
  { id: 2, name: 'Chicken curry', veg: false },
  { id: 3, name: 'Curd rice', veg: true },
]

export default function App() {
  const [onlyVeg, setOnlyVeg] = useState(false)

  // Not state. They follow from what we already know.
  const visible = onlyVeg ? dishes.filter((dish) => dish.veg) : dishes
  const label = `${visible.length} of ${dishes.length} dishes`

  return (
    <>
      <label>
        <input type="checkbox" checked={onlyVeg} onChange={(e) => setOnlyVeg(e.target.checked)} />
        Only vegetarian
      </label>
      <p>{label}</p>
      <ul>{visible.map((dish) => <li key={dish.id}>{dish.name}</li>)}</ul>
    </>
  )
}
```

`visible` and `label` can never be wrong. They are made fresh on every render. This is called **derived** data.

## Five rules for good state

- **Group what changes together.** `x` and `y` of a pointer are one state, `{ x, y }`.
- **Avoid contradictions.** `isSending` and `isSent` can both be true, which makes no sense. One `status` with the values `'typing'`, `'sending'` and `'sent'` cannot lie.
- **Avoid redundancy.** Do not store what you can calculate.
- **Avoid duplication.** Do not store the same object in two places. Store the **id** of the chosen item, and look the item up.
- **Avoid deep nesting.** Flat state is easier to update.

## One status instead of three booleans

Three booleans have eight combinations, and only three of them make sense here. A status has exactly the ones you allow.

```tsx run
import { useState } from 'react'

type Status = 'typing' | 'sending' | 'sent'

export default function App() {
  const [status, setStatus] = useState<Status>('typing')

  function handleSend() {
    setStatus('sending')
    setTimeout(() => setStatus('sent'), 1200)
  }

  if (status === 'sent') return <p className="ok">Thank you! The kitchen read it.</p>
  return (
    <>
      <textarea disabled={status === 'sending'} defaultValue="The dal was great." />
      <p><button disabled={status === 'sending'} onClick={handleSend}>{status === 'sending' ? 'Sending…' : 'Send'}</button></p>
    </>
  )
}
```

## Do not copy props into state

`useState(price)` reads `price` only once, for the first render. When the parent passes a new price, the state keeps the old one. Use the prop directly.

There is one honest exception: you really want only the **starting** value. Then say so in the name, `initialPrice`.

## What if the calculation is slow?

Usually it is not. Filtering a few hundred entries takes far less than a millisecond. If you measured and it really is slow, `useMemo` can remember the result. It is still derived data, not state. Chapter [[memo]] shows how.

## When it goes wrong

- **The screen is always one step behind.** You update one state from another in an effect. Calculate it while rendering.
- **After clearing the search, the full list does not come back.** You stored the filtered list in place of the full one. Keep the full list and the search text, and calculate the rest.
- **A form does not take over new props.** `useState(props.name)` reads the prop only once. Use the prop directly, or give the form a `key`, as in chapter [[reset-state]].
- **The details show old data after editing.** You stored a copy of the selected object. Store its id and look it up.

## Words to know

- **Source of truth**: the one place where a fact is stored.
- **Derived data**: everything that can be calculated from the state.
- **Redundant state**: a stored copy of something you already know.
- **Impossible state**: a combination that should never exist, such as "sending" and "sent" at once.
- **Normalised**: flat data in which objects refer to each other by id.

## Try it yourself

1. In the first React example, add a search field. How many states do you have now, and how many values are calculated?
2. In the second example, let the sending fail every second time, and show an error with "Try again". Add one status, not one boolean.
3. Add a checkbox "Select all" to a list of dishes. Is "all are selected" a state?

## Recap

- State is only what you cannot calculate.
- One fact, one place.
- Prefer one status to several booleans.
- Store ids, not copies of objects.
- Do not copy props into state.
