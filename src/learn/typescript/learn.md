# TypeScript with React

Types are notes that the computer checks. In React they pay off most at the border between components: what may I pass in? Good types go further. They make wrong states **impossible to write**.

## The concept

A **type** says which values are allowed. TypeScript checks this while you write, and removes all types before the code runs. So types cost nothing at run time, and they cannot protect you at run time either.

In React the most important place is the border between two components. The types of the props are the contract: what must I pass, what may I leave out, and what do I get back?

## What you will learn

- How to type props, events and Hooks
- How a union makes wrong states impossible
- How to be reminded of every forgotten case
- How to write components that work with any type
- Where TypeScript cannot help

## Without TypeScript

```js run
const root = document.getElementById('root')
const line = (text) => { root.innerHTML += `<p class="card">${text}</p>` }

const withTip = (price) => price + 20
const typed = '190' // values from a form are always text
line(`With the tip: ₹${withTip(typed)}`)

const dish = { title: 'Dal tadka' }
line(`Today: ${dish.titel}`)
```

"₹19020" and "Today: undefined". JavaScript does not complain. It politely shows nonsense, and your customer finds it before you do. With `(price: number)` in the first function, TypeScript underlines both mistakes while you are still typing.

## How TypeScript solves it

You write down once what is allowed. The editor checks every use, in all files, after every change. If you rename a field, you get a list of all places that still use the old name. That is the real gain in a large project. It is not about typing mistakes. It is about the courage to change something.

TypeScript compares **shapes**, not names. If an object has all required fields with the right types, it fits, wherever it comes from.

## Typing props

Describe the props as an object type, and unpack them.

```tsx
type DishProps = {
  name: string
  price: number
  spicy?: boolean                       // may be missing
  size: 'small' | 'large'               // only these two
  onOrder: (name: string) => void       // a function
  children: ReactNode                   // anything React can display
}

function Dish({ name, price, spicy = false, size, onOrder, children }: DishProps) { … }
```

You do not need `React.FC`. The return type is found by itself.

To accept everything a real button accepts, take the props from React: `type Props = ComponentProps<'button'> & { tone?: 'danger' }`.

## Hooks: mostly nothing to do

- `useState(0)` is a number. TypeScript sees it.
- `useState<User | null>(null)` needs help, because `null` alone says too little.
- `useState<Dish[]>([])` too, otherwise the list may contain nothing.
- `useRef<HTMLInputElement>(null)` for an element.
- `useReducer` finds its types from the reducer. Type `state` and `action` there.

For events, write the handler inline and let TypeScript infer it, or use `ChangeEvent<HTMLInputElement>`, `MouseEvent<HTMLButtonElement>` and similar names.

## Discriminated unions: only possible states

Here is the most valuable idea of this chapter. Look at this type:

```tsx
type Payment = { status: string; receipt?: string; reason?: string }
```

It allows a paid order without a receipt, and a failed one with a receipt but without a reason. Nobody wants that, but the type permits it. A **union** says exactly what can happen. The common field `status` is the label by which TypeScript knows which case it is.

```tsx run
type Payment =
  | { status: 'open' }
  | { status: 'paid'; receipt: string }
  | { status: 'failed'; reason: string }

function PaymentLine({ payment }: { payment: Payment }) {
  switch (payment.status) {
    case 'open':
      return <p>Waiting for the payment</p>
    case 'paid':
      return <p className="ok">Paid, receipt {payment.receipt}</p>
    case 'failed':
      return <p className="error">Failed: {payment.reason}</p>
  }
}

export default function App() {
  return (
    <>
      <PaymentLine payment={{ status: 'open' }} />
      <PaymentLine payment={{ status: 'paid', receipt: 'R-118' }} />
      <PaymentLine payment={{ status: 'failed', reason: 'The card has expired' }} />
    </>
  )
}
```

It is like a set of forms at an office. The form for a refund has a field for the reason. The form for a purchase does not even have it, so nobody can fill in the wrong thing.

Inside `case 'paid'` TypeScript knows that `receipt` exists. In `case 'open'` you may not even mention it. The lab runs the code without checking types, so try this one in your own editor to see the errors.

The picture counts how many combinations a type allows, for an order with four statuses.

[picture]

## Never forget a case

When somebody adds `'refunded'` next month, you want an error in every place that must handle it:

```tsx
default: {
  const missing: never = payment   // an error as soon as a case is missing
  return missing
}
```

`never` means "there is nothing left". If something is left, it does not fit.

The same idea works for props: `{ kind: 'link'; href: string } | { kind: 'button'; onClick: () => void }` allows either one or the other.

## Generic components

A list does not care what it shows, but it should not forget the type. A **type parameter** connects the props with each other.

```tsx run
import type { ReactNode } from 'react'

type ListProps<T> = { items: T[]; getKey: (item: T) => string | number; render: (item: T) => ReactNode }

function List<T>({ items, getKey, render }: ListProps<T>) {
  if (items.length === 0) return <p>Nothing here yet.</p>
  return <ul>{items.map((item) => <li key={getKey(item)}>{render(item)}</li>)}</ul>
}

export default function App() {
  return (
    <>
      <List items={[{ id: 1, name: 'Dal' }, { id: 2, name: 'Rice' }]} getKey={(d) => d.id} render={(d) => d.name} />
      <List items={['Pune', 'Mumbai']} getKey={(c) => c} render={(c) => <b>{c}</b>} />
    </>
  )
}
```

In the first list `d` is a dish, in the second `c` is a text. Nobody wrote a type for it.

## Types end at the border of your app

TypeScript checks your code, not the server. `await response.json() as Dish[]` is a claim, not a check. If the data matters, check it when it arrives, for example with Zod, and derive the type from the schema.

And avoid `any`. It switches off the checks and spreads. Use `unknown`, and find out what it is.

## When it goes wrong

- **"Object is possibly 'null'."** The value may really be missing. Handle that case. A `!` only silences the warning, and the crash comes later.
- **"Property 'receipt' does not exist on type 'Payment'."** You have not checked the status yet. After `if (payment.status === 'paid')` it is there.
- **"Type 'string' is not assignable to type '"small" | "large"'."** TypeScript has widened your text to any string. Add `as const`, or give the variable a type.
- **The types are right, and the app crashes anyway.** The data came from outside and looks different. Check it when it arrives.

## Words to know

- **Inference**: TypeScript finds the type by itself.
- **Union**: one of several types, such as `string | null`.
- **Discriminated union**: a union with a common field that tells its members apart.
- **Narrowing**: after a check, TypeScript knows more about a value.
- **Generic**: a type with a parameter, such as `List<T>`.
- **`never`**: the type without any value. It is useful for finding forgotten cases.

## Try it yourself

1. In your own editor, add the status `refunded` with a date to `Payment`. Which places turn red?
2. Write the props for a button that is either a link with `href` or a button with `onClick`, but never both.
3. Give `List` an optional prop `empty` for the text of an empty list.

## Recap

- Type props, let TypeScript infer the rest.
- Discriminated unions make impossible states impossible.
- `never` finds forgotten cases.
- Generics keep the type through reusable components.
- Data from outside must be checked at run time.
