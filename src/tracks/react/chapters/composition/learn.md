# Composition: pieces instead of options

A component gets popular. Every team wants one small thing more, and each wish becomes a new prop. After a year it has fourteen booleans, and nobody dares to touch it. **Composition** is the way out: do not describe variations, let people put pieces together.

## The concept

There are two ways to order a sandwich. In one shop you fill in a form: cheese yes or no, tomato yes or no, toasted yes or no. A wish that is not on the form is impossible. In the other shop you get bread and choose from the counter.

`<Card showBadge showPrice isCompact />` is the form. `<Card><Badge /><Price /></Card>` is the counter. The second way is **composition**: you build large things by putting small ones together. The person who uses the component decides what goes into it. This reversal has a name, **inversion of control**.

## What you will learn

- Why booleans make a component harder with each wish
- How `children` and slots keep it open
- How to specialise a component without inheritance
- When a prop is still the better choice

## In plain JavaScript

The choice between a form and a counter exists in every language.

```js run
const root = document.getElementById('root')

// The form: every wish is one more option and one more `if`.
function noticeWithOptions({ text, showRetry, showHelp }) {
  const box = document.createElement('div')
  box.className = 'card'
  box.textContent = text
  if (showRetry) box.append(' ', button('Try again'))
  if (showHelp) box.append(' ', button('Help'))
  return box
}

// The counter: the box does not know what it holds.
function notice(...content) {
  const box = document.createElement('div')
  box.className = 'card'
  box.append(...content)
  return box
}

function button(label) {
  const element = document.createElement('button')
  element.textContent = label
  return element
}

root.append(
  noticeWithOptions({ text: 'The payment failed.', showRetry: true }),
  notice('The payment failed. ', button('Try again'), ' ', button('Pay in cash')),
)
```

The second function can do more with less code, and it will never have to change. HTML works the same way. A `<div>` has no option `showButton`. You put a button into it.

## How React solves it

In React this style is especially easy, because JSX is an ordinary **value**. `<Button />` is a small object. You can keep it in a variable, put it into an array or pass it as a prop. So a slot needs no special feature. It is only a prop that happens to contain JSX.

Object-oriented libraries often use **inheritance** for variations, such as `class RedButton extends Button`. The React team wrote that it found no case in thousands of components where it would recommend this. Composition covers it.

The picture shows a card on which more and more pages have special wishes.

[picture]

## `children` is the simplest opening

You know it from chapter [[props]]: the component draws the frame, and the caller fills it.

```tsx run
import type { ReactNode } from 'react'

function Notice({ tone, children }: { tone: 'ok' | 'error'; children: ReactNode }) {
  return <div role="status" className={`card ${tone}`}>{children}</div>
}

export default function App() {
  return (
    <>
      <Notice tone="ok">Your lunch is on the way.</Notice>
      <Notice tone="error">
        The payment failed. <button className="quiet">Pay again</button>
      </Notice>
    </>
  )
}
```

Nobody had to invent a prop such as `showRetryButton` or `retryText`. `Notice` will never have to change for the next wish either.

## Several openings: slots

JSX is an ordinary value. You can pass it through any prop, not only `children`. Such openings with a name are called **slots**.

```tsx run
import type { ReactNode } from 'react'

function Page({ title, actions, side, children }: { title: string; actions?: ReactNode; side: ReactNode; children: ReactNode }) {
  return (
    <>
      <header><h1>{title}</h1><div className="row">{actions}</div></header>
      <div className="split">
        <main>{children}</main>
        <aside className="card">{side}</aside>
      </div>
    </>
  )
}

export default function App() {
  return (
    <Page title="Kitchen" actions={<button>New dish</button>} side={<p>Open until 14:30</p>}>
      <ul><li>Paneer thali</li><li>Curd rice</li></ul>
    </Page>
  )
}
```

`Page` decides **where** things go. The caller decides **what** they are.

## Specialise by wrapping

You want a common variation without repeating it? Do not add a prop to the general component. Write a small one that uses it.

```tsx
function DeleteButton(props: ButtonProps) {
  return <Button tone="danger" {...props}>Delete</Button>
}
```

React has no inheritance between components, and nobody misses it. Composition does the job.

## It also shortens the way for props

If `App` creates `<Avatar user={user} />` and passes it into a slot, the layers in between never hear about `user`. That is often the better cure for prop drilling than context, and it saves renders, as you saw in chapter [[rendering]].

## When a boolean is right

Not every prop is bad. `disabled`, `loading` or `size="small"` are good: they describe one clear quality, and they can be combined freely.

Warning signs are different:

- Booleans that exclude each other, such as `isSale` and `isSoldOut`. A single `variant` is better.
- Props that only one caller uses.
- Props for the inner parts, such as `headerIconColor`.
- A new `if` in the component for each new page.

## The price of freedom

The more open a component is, the more can be done wrongly with it, and the more each caller must write. So offer both: open building blocks, and one or two ready combinations for the usual case.

Avoid `cloneElement` and `Children.map` to change what the caller passed in. They break as soon as somebody wraps the child. Use props or context.

## When it goes wrong

- **A combination that nobody tested looks broken.** Four booleans make sixteen variants. Replace them with one `variant`, or with openings.
- **The content needs to know whether the frame is open.** Pass a function as `children`, or use a context as in chapter [[compound]].
- **Everybody builds the same combination again.** That is too much freedom. Offer a ready-made version for the usual case.
- **`memo` on the frame does nothing.** JSX in a prop is a new object at every render. That is normal for open components.

## Words to know

- **Composition**: building components out of other components.
- **Slot**: a prop with a name that takes JSX.
- **Inversion of control**: the caller decides what is inside.
- **Variant**: one of a few fixed looks, such as `tone="danger"`.
- **Inheritance**: deriving one class from another. React components do not use it.

## Try it yourself

1. Give `Notice` an opening for an icon. Do you use `children` or a slot?
2. Write `PaymentNotice`, a ready-made version of `Notice` with a retry button and a prop `onRetry`.
3. Show a page without a side column. What must `Page` do if `side` is missing?

## Recap

- Configure little, compose much.
- `children` is one opening, slots are several.
- The frame decides where, the caller decides what.
- Specialise by wrapping, not with another boolean.
