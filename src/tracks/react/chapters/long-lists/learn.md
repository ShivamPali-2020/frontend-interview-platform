# Long lists: draw only what people see

A list with 50 rows needs no thought. A list with 5,000 rows makes the page slow, although every row is cheap. This chapter shows the usual ways out, and what each of them costs.

## The concept

When a film shows a street in old Bombay, nobody builds old Bombay. They build the fronts of the houses that the camera can see. Behind them is nothing. When the camera moves on, the same fronts are carried to the next corner.

A long list can work like this, too. The visitor sees perhaps ten rows at a time. So you draw these ten, and when they scroll, you draw the next ten. This is called **windowing**, or **virtualization**.

## What you will learn

- Why many cheap rows are expensive together
- How windowing works, with a few lines of code
- What it breaks, and how you repair that
- `content-visibility`, with which the browser does a part of it alone
- When you need nothing of this at all

## In plain JavaScript

The browser needs two things: rows at the right place, and a scrollbar that believes in the whole list. So there is a tall empty box, and a few rows inside, placed by hand.

```js run
const root = document.getElementById('root')
root.innerHTML = '<div style="height: 240px; overflow: auto"><div style="position: relative"></div></div><p class="muted"></p>'
const [box, note] = root.children
const inside = box.firstElementChild
const COUNT = 100000
const ROW = 40

inside.style.height = `${COUNT * ROW}px` // as tall as all rows together, but empty

function draw() {
  const first = Math.floor(box.scrollTop / ROW)
  const last = Math.min(COUNT, first + 240 / ROW + 1)
  inside.innerHTML = ''
  for (let i = first; i < last; i++) {
    inside.insertAdjacentHTML('beforeend', `<div style="position: absolute; top: ${i * ROW}px">Order ${i + 1}</div>`)
  }
  note.textContent = `${inside.childElementCount} of ${COUNT} rows are on the page.`
}

box.onscroll = draw
draw()
```

Scroll as fast as you like. A hundred thousand orders, and never more than seven elements. The idea is one division: how far have we scrolled, and how tall is a row?

But every scroll throws all rows away and builds new ones. If somebody was typing in one of them, the text is gone.

## How React solves it

React has no special tool for long lists. It does not need one, because windowing is only a smaller list: you calculate which rows are visible, and draw them. The comparison that you know does the rest. With the right `key`, a row that stays visible keeps its element.

```tsx run
import { useState } from 'react'

const ROW = 40
const HEIGHT = 240
const orders = Array.from({ length: 100_000 }, (_, i) => ({ id: i + 1 }))

export default function App() {
  const [first, setFirst] = useState(0)
  const visible = orders.slice(first, first + HEIGHT / ROW + 1)
  console.log(`rendered, from order ${first + 1}`)

  return (
    <>
      <div style={{ height: HEIGHT, overflow: 'auto' }} onScroll={(e) => setFirst(Math.floor(e.currentTarget.scrollTop / ROW))}>
        <div style={{ height: orders.length * ROW, position: 'relative' }}>
          {visible.map((order, i) => (
            <div key={order.id} style={{ position: 'absolute', top: (first + i) * ROW }}>
              Order {order.id} <input aria-label={`Note for order ${order.id}`} />
            </div>
          ))}
        </div>
      </div>
      <p className="muted">{visible.length} of {orders.length} rows are on the page.</p>
    </>
  )
}
```

One detail is worth a look. The state is not the position in pixels, but the **number of the first row**. A scroll event comes at nearly every frame. But as long as the number stays the same, React has nothing to do.

[picture]

## Why many rows are expensive

Three parties have to work, and all of them for every row:

1. **React** calls your components and compares.
2. **The browser** calculates style and place of every element, also far below, where nobody looks.
3. **The memory** keeps all elements, their events and the state of every component.

`memo` helps only the first one, and only from the second time on. That is why a long list is slow at the beginning, and why it feels heavy later, even if React has nothing to do.

## What windowing breaks

What is not on the page does not exist. This sounds obvious, and it has consequences:

| It used to work by itself | Now |
| --- | --- |
| Rows keep their state, such as an open menu | State must live above the list, because rows disappear |
| The search of the browser finds every row | You need a search field of your own |
| A screen reader says "row 40 of 5,000" | You have to say it, with `aria-setsize` and `aria-posinset` |
| The focus stays where it was | It is lost when its row disappears |
| Rows may be as tall as they like | Somebody has to know or measure their height |

For equal heights, the lines above are enough. For everything else, take a library, such as **TanStack Virtual**. It measures rows, scrolls to a certain one, and works in both directions. It only calculates. The elements stay yours.

## `content-visibility`: let the browser skip

There is a way in between. One line of CSS tells the browser: do not calculate what is inside, as long as it is far away.

```tsx run
import { useLayoutEffect, useState } from 'react'

const orders = Array.from({ length: 4000 }, (_, i) => i + 1)
const lazy = { contentVisibility: 'auto', containIntrinsicSize: 'auto 80px' } as const

function List({ skip }: { skip: boolean }) {
  useLayoutEffect(() => {
    const start = performance.now()
    document.body.getBoundingClientRect() // the browser has to calculate everything now
    console.log(`${skip ? 'With' : 'Without'} content-visibility: ${(performance.now() - start).toFixed(0)} ms`)
  }, [])
  return <>{orders.map((n) => <div key={n} className="card" style={skip ? lazy : undefined}><b>Order {n}</b><p>Rajma chawal, curd rice, and please ring the bell twice.</p></div>)}</>
}

export default function App() {
  const [skip, setSkip] = useState(false)
  return (
    <>
      <button onClick={() => setSkip(!skip)}>{skip ? 'Calculate everything' : 'Skip what is far away'}</button>
      <List key={String(skip)} skip={skip} />
    </>
  )
}
```

`contain-intrinsic-size` says how tall a card probably is, so that the scrollbar fits. All elements are on the page, so the search of the browser finds them, and a screen reader, too. In return, React still has to render every row, and they still need memory. For some hundred rows with much content, this is often the better deal.

## Do you need the list at all?

Nobody reads 5,000 rows. People look for **one**. So the best answer is often a different page: a search, a filter, a sum, or 50 rows and "Show more". This helps people more than the fastest scrolling, and it saves the server work as well.

Windowing is for places where scrolling itself is the task: a table that somebody compares, a log, a chat, a feed.

## When it goes wrong

- **White gaps while scrolling fast.** The browser scrolls without waiting for JavaScript. Draw a few more rows above and below, the **overscan**.
- **Ticks and texts disappear.** The state was in the row. Move it above the list, with the id of the order.
- **The rows jump.** Their real height is not the one that you calculated with. Fix the height, or measure it with a library.
- **All rows are still on the page.** The box has no height of its own, so it grows with its content, and everything is "visible".
- **You open an order, go back, and the list begins at the top.** It is a new list. Remember the number of the first row outside of it.

## Words to know

- **Windowing**, **virtualization**: drawing only the visible part of a list.
- **Overscan**: a few rows more than necessary, above and below.
- **`content-visibility`**: CSS that lets the browser skip the inside of far away elements.
- **Pagination**: showing a list in parts.

## Try it yourself

1. In the React example, write something into a note, scroll away and back. What has happened, and where would the text have to live?
2. Add an overscan of three rows. The first row can then have a negative number. What do you do about it?
3. Remove the `key`, or use `i` as `key`. Write a note, and scroll by one row.

## Recap

- Many cheap rows are expensive for React, for the browser and for the memory.
- Windowing: a tall empty box, and a few rows at the right place.
- What is not on the page has no state, no focus, and cannot be found.
- First ask whether somebody needs the whole list.
