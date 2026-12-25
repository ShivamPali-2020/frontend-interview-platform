# Headless hooks: behaviour without a design

A dropdown is easy to draw and hard to get right: arrow keys, Escape, focus, roles for screen readers. If three teams need three designs, you want to share the hard part and leave the look open. Components of this kind are called **headless**.

## The concept

Car makers put the same engine into very different cars. The engine does not know the colour of the doors. A **headless** hook is the engine: it contains the behaviour. Each team builds its own body around it, the markup and the CSS.

In React the tool for this is a custom hook. For older code you should also know two more patterns, which people used before Hooks existed.

## What you will learn

- How to separate behaviour from design
- What a hook must return, so that every element gets the right props
- What render props and higher-order components are
- When to use a library instead

## In plain JavaScript

Browsers have started to offer behaviour without a design, too.

```js run
document.getElementById('root').innerHTML = `
  <button popovertarget="menu">My account</button>
  <div id="menu" popover>
    <p>Signed in as Asha</p>
    <button class="quiet">Sign out</button>
  </div>
  <p class="muted">Escape closes it, and so does a click outside.</p>`
```

There is no JavaScript in it, and still it closes with Escape. Look at `popover`, `<dialog>` and `<details>` first. They are free, and they work with the keyboard. Chapter [[portals]] has more about them.

They do not cover everything. A select with a search field, tiles with arrow keys or a date picker need code. In plain JavaScript such a helper needs finished elements: `new Listbox(document.querySelector('#city'))`. It adds its listeners afterwards, and has to trust that the markup fits.

## How React solves it

In React the order is reversed. The hook comes **first** and returns props as plain objects. You spread them onto any element you like: `<li {...optionProps}>`. Behaviour and markup are created together in the same render, so they cannot drift apart.

The picture shows two components that need the same behaviour in different designs.

[picture]

## A headless hook

The hook holds the state and the rules. It returns the state **and** the props that the elements need.

```tsx run
import { useId, useState } from 'react'

function useDisclosure() {
  const [open, setOpen] = useState(false)
  const id = useId()
  return {
    open,
    buttonProps: {
      'aria-expanded': open,
      'aria-controls': id,
      onClick: () => setOpen(!open),
    },
    panelProps: { id, hidden: !open },
  }
}

function Faq() {
  const { open, buttonProps, panelProps } = useDisclosure()
  return (
    <div className="card">
      <button {...buttonProps}>{open ? '−' : '+'} Can I cancel?</button>
      <p {...panelProps}>Yes, until 10:30.</p>
    </div>
  )
}

function Details() {
  const { buttonProps, panelProps } = useDisclosure()
  return (
    <>
      <span className="row">Paneer thali <button className="quiet" {...buttonProps}>Ingredients</button></span>
      <small {...panelProps}>Paneer, rice, dal, roti</small>
    </>
  )
}

export default function App() {
  return <><Faq /><Details /></>
}
```

Two designs, one behaviour. Nobody can forget `aria-expanded`, because it comes with the props.

`useId` makes an id that is unique on the page and the same on server and browser. Do not use it for keys in a list.

## Prop getters: when elements need arguments

In a list each option needs different props. Then the hook returns a **function**, such as `getOptionProps(index)`. The caller writes `<li {...getOptionProps(i)}>`.

A question that comes up quickly: what if the caller has an `onClick` as well? A later spread overwrites the earlier one. Good hooks accept the caller's props and combine them: `getOptionProps(i, { onClick })`.

## Older pattern 1: render props

A component does the work and calls a function that you pass in, to ask what it should draw.

```tsx run
import { useState, type ReactNode } from 'react'

function MousePosition({ children }: { children: (at: { x: number; y: number }) => ReactNode }) {
  const [at, setAt] = useState({ x: 0, y: 0 })
  return (
    <div className="card" style={{ height: 160 }} onMouseMove={(e) => setAt({ x: e.clientX, y: e.clientY })}>
      {children(at)}
    </div>
  )
}

export default function App() {
  return <MousePosition>{({ x, y }) => <p>The pointer is at {x}, {y}</p>}</MousePosition>
}
```

It is still useful when the component owns the markup around it, for example a virtual list that asks: "How do you draw row 17?" For pure behaviour a hook is simpler, because several render props grow into a pyramid.

## Older pattern 2: higher-order components

A function takes a component and returns a new one with extra abilities: `export default withUser(Profile)`. You will meet it in older code.

Its weak points: you cannot see where a prop comes from, two wrappers can use the same prop name, and types are difficult. `memo` and `lazy` have this form too, and there it is fine.

## Build it or take it?

For a dropdown, a dialog or a date picker in a real product, use a proven library: React Aria, Radix, Headless UI, Downshift. The details for keyboards, touch and screen readers take months. Build one yourself to learn, or when your case is really different.

## When it goes wrong

- **Your own `onClick` is ignored.** The props of the hook came later and replaced it. Spread them first, or let the hook combine both.
- **The keyboard does not work in one of the designs.** Somebody forgot to spread the props onto one element. A test that searches by role finds this.
- **Two dropdowns on a page influence each other.** They share an id. Create it with `useId`.
- **The hook returns twenty values.** It does several jobs. Split it into smaller hooks.

## Words to know

- **Headless**: behaviour without a look.
- **Prop getter**: a function that returns the props for one element.
- **Render prop**: a prop that is a function and returns JSX.
- **Higher-order component**: a function that takes a component and returns an extended one.

## Try it yourself

1. Use `useDisclosure` for a third design, for example a card that shows its back.
2. Close the panel with the Escape key, inside the hook. How many components did you have to change?
3. Write `MousePosition` as a hook, `useMousePosition`. Which version do you prefer, and why?

## Recap

- Headless means: behaviour and accessibility yes, look no.
- Today that is a hook that returns state and props.
- Render props and higher-order components are the older ways. Know them, and choose hooks for new code.
- For complex widgets, use a tested library.
