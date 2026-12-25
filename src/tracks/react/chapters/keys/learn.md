# Lists and keys

Most screens are lists: dishes, orders, messages. You keep the data in an array and turn each entry into a component. React asks one thing in return: a **key**, so that it can tell the entries apart.

## The concept

Lists move. Something is added at the top, something is removed, somebody sorts by price. After each change there is one question: **which of these rows is the one that was here before?** A person sees it at once. A program needs a mark on each row that stays the same. This mark is the **key**. It gives a row its **identity**.

## What you will learn

- How to turn an array into a list on the screen
- What React does with keys when a list changes
- Where good keys come from, and why the position is a bad one
- How to use a key to start a component afresh

## In plain JavaScript

The short way is to build the whole list again after each change.

```js run
const root = document.getElementById('root')
let orders = ['Paneer thali', 'Curd rice']

function draw() {
  root.innerHTML = `
    <button>New order</button>
    <ul>${orders.map((order) => `<li>${order} <input placeholder="Note"></li>`).join('')}</ul>`
  root.querySelector('button').onclick = () => {
    orders = ['Dal tadka', ...orders]
    draw()
  }
}
draw()
```

Type a note, and then press "New order". The note is gone. `innerHTML` threw away every row and made new ones. The text, the cursor and the scroll position went with them.

The careful way is to touch only what changed: insert one row here, remove another, move a third. That is possible. But you have to write this logic for adding, for removing, for sorting and for filtering, and each time you must find the right row.

## How React solves it

You always return the **complete** new list, as if you built everything again. React compares the old and the new list by their keys:

- **Same key in both lists:** keep the row, its element and its state, and change only what is different.
- **A new key:** create a row.
- **A missing key:** remove that row.
- **Same key, other place:** move the row.

So you write the short way, and get the careful way.

Comparing two trees perfectly would be very slow. React therefore makes two simple assumptions: elements of a different type make a different tree, and keys tell which children belong together. That is the core of its algorithm, and a frequent interview question.

## Turn data into components with `map`

`map` takes an array and gives you a new one. Here it takes dishes and gives elements. Use `filter` first when you want only some of them.

```tsx run
const dishes = [
  { id: 'd1', name: 'Paneer thali', price: 190, veg: true },
  { id: 'd2', name: 'Chicken curry', price: 240, veg: false },
  { id: 'd3', name: 'Curd rice', price: 120, veg: true },
]

export default function App() {
  const vegetarian = dishes.filter((dish) => dish.veg)
  return (
    <ul>
      {vegetarian.map((dish) => (
        <li key={dish.id}>
          <span>{dish.name}</span>
          <b>₹{dish.price}</b>
        </li>
      ))}
    </ul>
  )
}
```

A small trap: `(dish) => <li/>` returns the element. With curly braces, `(dish) => { … }`, you must write `return` yourself.

## A key is a name tag

Imagine a queue of people without names. You only know "first, second, third". When the first person leaves, everyone gets a new number, and you mix them up. With name tags you always know who is who, wherever they stand.

React compares the last list with the new one. With keys it can say: "`d2` moved up, `d1` is gone." Without good keys it can only compare positions.

- Keys must be **unique among siblings**. Another list may use the same ones.
- Keys must **not change**. Do not create them during rendering.
- The key belongs on the outermost element inside `map`, not deeper.
- A component cannot read its `key`. If it needs the id, pass it again as a prop.

## Where keys come from

- **Data from a server** has an id. Use it.
- **Data created in the browser** gets an id when it is created: `crypto.randomUUID()` inside the event handler, or a counter.

Never use `Math.random()` while rendering. Each render would bring new keys, so React would throw away every row and build it again, with everything that people had typed.

And the position in the array? `key={index}` is what React uses when you give no key. It is only safe if the list never changes order, nothing is inserted or removed, and the rows hold no state.

The picture compares both kinds of keys while an order leaves the list.

[picture]

## React keeps state by position and key

This idea goes further than lists. React remembers state for a **place in the tree**. The same component in the same place keeps its state. A different `key` means a different thing, so React starts fresh.

That gives you a clean way to reset a component:

```tsx run
import { useState } from 'react'

function Note({ to }: { to: string }) {
  const [text, setText] = useState('')
  return (
    <label>
      Note for {to}
      <input value={text} onChange={(e) => setText(e.target.value)} />
    </label>
  )
}

export default function App() {
  const [chef, setChef] = useState('Asha')
  return (
    <>
      <div className="row">
        <button className="quiet" onClick={() => setChef('Asha')}>Asha</button>
        <button className="quiet" onClick={() => setChef('Ravi')}>Ravi</button>
      </div>
      <h3>Without a key</h3>
      <Note to={chef} />
      <h3>With a key</h3>
      <Note key={chef} to={chef} />
    </>
  )
}
```

Type in both fields and switch the chef. The first note keeps its text and would now go to the wrong person. The second starts empty. Chapter [[reset-state]] is all about this.

## When it goes wrong

- **"Each child in a list should have a unique "key" prop."** The key is missing, or it is not on the outermost element inside `map`. A Fragment needs the long form: `<Fragment key={id}>`.
- **"Encountered two children with the same key."** Two entries share an id. React may then show one twice or leave one out. Repair the data.
- **A field loses the cursor after each letter.** Its key changes while you type, for example `key={item.text}` or `key={Math.random()}`. React removes the old field and creates a new one.
- **The list stays empty, and there is no error.** `map((x) => { <li>…</li> })` returns nothing. Add `return`, or use round brackets.

## Words to know

- **Key**: the identity of an element among its siblings.
- **Siblings**: elements with the same parent.
- **Diffing**: comparing the old and the new tree.
- **Reset by key**: giving a new key, so that React starts a component afresh.

## Try it yourself

1. In the first React example, show only dishes under ₹200, the cheapest first. Use `filter` and `toSorted`.
2. Write above the list how many dishes are visible.
3. Write the plain JavaScript example in React, with a state for the orders. What must each order have, so that the note survives?

## Recap

- `map` turns data into elements, `filter` chooses.
- A key is an identity that stays the same when the position changes.
- Take keys from the data, not from the position and not from chance.
- A new key tells React: this is a new thing, start fresh.
