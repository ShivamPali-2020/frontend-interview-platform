# Portals: draw it somewhere else

Menus, tooltips and dialogs have a common problem: they belong to a small button in a small card, but they have to appear above everything. This chapter shows how an element can live in one place and be drawn in another, and when the browser does this for you.

## The concept

Your cousin has moved to another city. Their address is different, their neighbours are different, and they follow the rules of the other city. But they still belong to the family. They get the invitations, they are on the family photo, and if something happens to them, you get the call.

A **portal** makes exactly that possible for an element. On the page, it lives somewhere else. In React, it stays the child of its component.

## What you will learn

- Why a menu is cut off, and why a high `z-index` does not help
- How `createPortal` works
- What stays with the family, and what changes with the new address
- When `<dialog>` and `popover` make a portal unnecessary

## In plain JavaScript

A card with `overflow: hidden` cuts off everything that sticks out of it. Often this is wanted, for example so that a photo gets round corners. A menu inside of it suffers, too.

```js run
const root = document.getElementById('root')
root.innerHTML = `
  <div class="card" style="overflow: hidden; height: 66px; position: relative">
    <b>Rajma chawal</b>
    <div class="menu card" style="position: absolute; top: 40px; left: 14px; z-index: 9999">Change<br>Pause<br>Cancel</div>
  </div>
  <p><button>Move the menu to the end of the page</button></p>`

const menu = root.querySelector('.menu')

root.querySelector('button').onclick = () => {
  const { top, left } = menu.getBoundingClientRect() // where is it now?
  menu.style.position = 'fixed'
  menu.style.top = `${top}px`
  menu.style.left = `${left}px`
  document.body.append(menu)
}
```

The `z-index` of 9999 does not help, because it only decides who lies **on top**. The card does not cover the menu. It cuts it off, like the frame of a window.

After the click, the same element stands at the end of the page. No card can cut it off there. In return, you have to calculate its place yourself.

## How React solves it

In React, you must not move an element by hand. You know why from chapter [[internals]]: React would look for it in the old place. So you tell React from the beginning where it should go:

```tsx run
import { useState } from 'react'
import { createPortal } from 'react-dom'

export default function App() {
  const [place, setPlace] = useState<DOMRect | null>(null)
  return (
    <div className="card" style={{ overflow: 'hidden', height: 40 }}>
      <b>Rajma chawal</b>{' '}
      <button onClick={(e) => setPlace(place ? null : e.currentTarget.getBoundingClientRect())}>⋯</button>
      {place && createPortal(
        <div className="card" style={{ position: 'fixed', top: place.bottom + 4, left: place.left }}>
          Change<br />Pause<br />Cancel
        </div>,
        document.body,
      )}
    </div>
  )
}
```

`createPortal` takes two things: **what** should be drawn, and **where**. It returns something that you use like any other JSX. When the card disappears, its menu disappears, too. You do not have to clean up.

The button tells us its place on the screen at the moment of the click. The menu goes right below it.

## It still belongs to the family

A portal changes the address on the page, and nothing else. State, props and context work as before. And events do something that surprises many people:

```tsx run
import { createContext, use, useRef } from 'react'
import { createPortal } from 'react-dom'

const City = createContext('nowhere')

function Menu() {
  return <button onClick={() => console.log('1. the button was clicked')}>Order in {use(City)}</button>
}

export default function App() {
  const card = useRef<HTMLDivElement>(null)

  return (
    <City value="Pune">
      <div ref={card} className="card" onClick={(e) => {
        console.log('2. the card was clicked')
        console.log('   Is the button inside the card, on the page?', card.current!.contains(e.target as Node))
      }}>
        This is the card. The button is not in here.
        {createPortal(<Menu />, document.body)}
      </div>
    </City>
  )
}
```

The click travels up **in React**, not on the page. The card gets a click from a button that is not inside of it. Mostly this is what you want, because the card is the parent. But if a click on the card opens the order, a click in its menu opens it, too.

[picture]

## What changes with the new address

Everything that follows the **page** instead of React:

- **CSS.** Colours and fonts are inherited from the new neighbours. A menu out of a dark card is suddenly bright.
- **The Tab key.** It goes through the page from top to bottom. The menu is now at the very end, far away from its button.
- **`contains()`**, as in the example. "Was the click outside of my card?" gives the wrong answer for the menu.

So whoever opens something with a portal has to move the focus into it, and back to the button at the end.

## The browser can do this, too

For a long time, portals were the only way. Today the browser has its own place above everything, the **top layer**. Nothing cuts it off, and nothing can cover it. Two kinds of elements get there:

- **`<dialog>`**, when you open it with `showModal()`. For questions that must be answered first.
- **`popover`**, for menus and hints. It closes with Escape or with a click outside, and you need no state for that.

```tsx run
export default function App() {
  return (
    <div className="card" style={{ overflow: 'hidden', height: 40 }}>
      <b>Rajma chawal</b>{' '}
      <button popoverTarget="menu" style={{ anchorName: '--dots' }}>⋯</button>
      <div id="menu" popover="auto" className="card" style={{ positionAnchor: '--dots', positionArea: 'bottom span-right', margin: 0 }}>
        Change<br />Pause<br />Cancel
      </div>
    </div>
  )
}
```

No state, no portal, no calculated place. The menu stands in the card, on the page and in React, and it is still not cut off. The last two properties are **CSS anchor positioning**: the menu holds on to its button, also when the page scrolls. All current browsers know this since January 2026. If your customers have older devices, the menu needs another way to its place.

| | Portal | `<dialog>` | `popover` |
| --- | --- | --- | --- |
| Never cut off | yes | yes | yes |
| Escape closes it | you write it | yes | yes |
| A click outside closes it | you write it | if you want | yes |
| The focus stays inside | you write it | yes | no |
| Appears anywhere on the page | yes | no | no |

So take `popover` for menus, `<dialog>` for dialogs, and a portal if something really has to live at another place: a list of messages in the corner, a window on a foreign map, or a part of a page that React has not built.

## When it goes wrong

- **A click in the menu also opens the card.** Events travel through the React tree. Best: do not make the whole card clickable, but a link inside of it. Otherwise, stop the event with `stopPropagation` at the menu.
- **"Target container is not a DOM element."** The place does not exist, or not yet.
- **"Portals are not currently supported by the server renderer."** A server has no page. Draw the portal only after a click, or after mounting.
- **The menu hangs in the air when the page scrolls.** Its place was calculated once. Close it while scrolling, use anchor positioning, or a library such as Floating UI.
- **The menu lies below another element, in spite of its `z-index`.** The two are in different **stacking contexts**. A number only counts among siblings. Another reason for the top layer.

## Words to know

- **Portal**: an element that is drawn at another place of the page, and stays a child in React.
- **Clipping**: cutting off what sticks out of an element.
- **Stacking context**: a group of elements that share a place in the stack. A `z-index` only counts inside of it.
- **Top layer**: the place above everything, for `<dialog>` and `popover`.
- **Light dismiss**: a click outside or Escape closes something.

## Try it yourself

1. In the example with the two messages, call `e.stopPropagation()` in the button. Which line disappears?
2. Give the card in the first React example `color: 'red'`. What happens to the menu, and why?
3. Open the last example, and close it in three ways: Escape, a click outside, and the button.

## Recap

- `z-index` decides who lies on top. It does not help against being cut off.
- A portal changes the place on the page. Context and events still follow React.
- CSS, the Tab key and `contains()` follow the page.
- For menus and dialogs, ask the browser first.
