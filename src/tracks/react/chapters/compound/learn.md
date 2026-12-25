# Compound components

HTML has `<select>` and `<option>`. Alone, neither makes sense. Together they work without you connecting them. **Compound components** bring this idea to your own components: several parts, one common memory.

## The concept

Some components only make sense as a **family**: tabs with their panels, a menu with its entries, a question with its answer. The members share one secret, for example which of them is open. They have to know it. The person who uses the family should not have to care.

## What you will learn

- When several small parts are better than one big component
- How the parts share a state through a private context
- Who is responsible for the behaviour, and who for the layout
- How to give errors that help

## In plain JavaScript

HTML has had such families for a long time. This one needs no code at all.

```js run
document.getElementById('root').innerHTML = `
  <details name="faq"><summary>When does lunch arrive?</summary><p>Between 12:00 and 14:30.</p></details>
  <details name="faq"><summary>How can I pay?</summary><p>With UPI, by card or in cash.</p></details>
  <label><input type="radio" name="size" checked> Small</label>
  <label><input type="radio" name="size"> Large</label>`
```

Open the first question and then the second. The browser closes the first, because both have the same `name`. The radio buttons work in the same way. If that is all you need, use it in React too.

You need your own family when the browser has none for your case, such as tabs, or when the design or the behaviour goes further. In plain JavaScript you would search for all parts, give each one its listeners, and repeat that for parts that are added later.

## How React solves it

HTML connects the members by a name, and the name must be unique on the page. React connects them through the **tree**. A part asks for the context and gets the closest family above it. Two accordions on one page never disturb each other, and a part that is added later belongs to the family at once.

## The shape of the problem

A component that takes everything through one prop is comfortable at first:

```tsx
<Accordion items={[{ title: 'Delivery', text: '…' }, { title: 'Payment', text: '…' }]} />
```

Then somebody wants an icon in the second title, and a line between the first two. The array grows new fields for each wish. The structure of the page is hidden in data, and nobody can put anything in between.

With parts, the caller writes the structure as JSX:

```tsx
<Accordion>
  <Item id="delivery" title="Delivery">…</Item>
  <hr />
  <Item id="payment" title={<><Icon /> Payment</>}>…</Item>
</Accordion>
```

## The parts talk through context

The outer component holds the state. It offers it through a context which only the parts know. Think of a team with its own radio channel. The people around do not hear it, and they need not.

```tsx run
import { createContext, useContext, useState, type ReactNode } from 'react'

type AccordionState = { open: string | null; toggle: (id: string) => void }
const AccordionContext = createContext<AccordionState | null>(null)

function useAccordion() {
  const state = useContext(AccordionContext)
  if (!state) throw new Error('<Item> must be inside <Accordion>')
  return state
}

function Accordion({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<string | null>(null)
  const toggle = (id: string) => setOpen(open === id ? null : id)
  return <AccordionContext value={{ open, toggle }}>{children}</AccordionContext>
}

function Item({ id, title, children }: { id: string; title: ReactNode; children: ReactNode }) {
  const { open, toggle } = useAccordion()
  const isOpen = open === id
  return (
    <section className="card">
      <button className="quiet" aria-expanded={isOpen} onClick={() => toggle(id)}>{title}</button>
      {isOpen && <div>{children}</div>}
    </section>
  )
}

export default function App() {
  return (
    <Accordion>
      <Item id="delivery" title="When does lunch arrive?"><p>Between 12:00 and 14:30.</p></Item>
      <p className="muted">Anything can stand between the items.</p>
      <Item id="payment" title={<>How can I pay? <span className="badge">New</span></>}><p>With UPI, by card or in cash.</p></Item>
    </Accordion>
  )
}
```

Open one item, then the other. The first closes, although the two do not know each other.

The picture shows a family of tabs with a foreign button in the middle.

[picture]

## Who is responsible for what?

- **The outer part:** the state and the rules, such as "only one is open".
- **The inner parts:** their own markup, and the accessibility that belongs to it.
- **The caller:** the order, the content and everything in between.

That is the strength of the pattern. Behaviour stays in one place, and the layout is free.

## Give errors that help

An `Item` without an `Accordion` cannot work. Without the check, the message would be "cannot destructure property of null". One line in `useAccordion` makes it a sentence with a solution. Users of your component will thank you.

## Avoid the old trick

In older code you will find `React.Children.map` with `cloneElement`, which secretly gives props to the direct children. It fails as soon as somebody puts a `<div>` around an item. Context reaches any depth.

## When should you use it?

- **Yes:** tabs, accordions, menus, dialogs, a select. Several parts, one state, and different layouts.
- **No:** when there is only one layout. An array prop is shorter then, and it is easier to type and to check.

Radix, React Aria and similar libraries are built like this. Once you know the pattern, you can read their documentation quickly.

## When it goes wrong

- **Two parts are open at the same time.** They have the same id.
- **Your own error appears: "`<Item>` must be inside `<Accordion>`".** The check is working. One part stands outside of the family.
- **The caller wants to open a part from outside, and cannot.** The state is locked in. Offer `value` and `onChange`, as in chapter [[controlled]].
- **A screen reader does not understand the connection.** Link the parts with `aria-controls` and `id`. Create the ids with `useId` in the outer component.

## Words to know

- **Compound components**: several components that work as one and share a state.
- **Implicit state**: state that the user of the component never sees.
- **Private context**: a context that is not exported.
- **Dot notation**: `<Accordion.Item>`. It is the same pattern with another spelling.

## Try it yourself

1. Allow several items to be open at the same time. Which component must change, and which ones not?
2. Add a prop `defaultOpen` to `Accordion`.
3. Split `Item` into `Header` and `Panel`, so that the caller can put something between the two. How does the panel learn to which item it belongs?

## Recap

- One outer component holds the state, the parts read it from a private context.
- The caller writes the structure as JSX.
- Throw a clear error if a part stands alone.
- Use it where layouts differ, not everywhere.
