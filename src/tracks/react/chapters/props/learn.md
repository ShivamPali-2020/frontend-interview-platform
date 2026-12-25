# Props and pure components

In chapter [[components]], all cards showed the same dish. To be useful, a component must accept information. It receives it through **props**. You will also learn the one rule that React expects every component to follow: be pure.

## The concept

A component without inputs always looks the same. **Props** are its inputs, just as arguments are the inputs of a function. The parent passes them, and the child receives them: `<Dish name="Dal" price={90} />`.

The second half of the concept is the direction. Data flows only **down**, from parent to child, never sideways and never back up. This is called **one-way data flow**. It sounds like a limit, but it is a gift. When a price on the screen is wrong, there is exactly one path to follow: up, from parent to parent, until you find the place where the wrong number was made.

## What you will learn

- How a parent gives information to a child
- What `children` is, and why it makes a component flexible
- What "pure" means, and why React depends on it
- Why you must not change a prop, and what to do instead

## In plain JavaScript

Functions with arguments exist in plain JavaScript, of course. What is missing is protection. Objects and arrays are passed as references, so every function that receives one can change it for everybody else.

```js run
const root = document.getElementById('root')
const queue = ['Ravi', 'Asha', 'Meera'] // who ordered first?

function showNext() {
  root.innerHTML += `<p class="card">Next order: ${queue[0]}</p>`
}
function showNames() {
  root.innerHTML += `<p class="card">Customers: ${queue.sort().join(', ')}</p>`
}

showNext()
showNames()
showNext() // the same function, a different answer
```

First Ravi is next, and then suddenly Asha. Nobody wanted that. `showNames` only wanted to print a sorted list, but `sort()` changes the array itself, and both functions share it. In a large app such a bug takes hours, because the guilty function is somewhere else.

## How React solves it

JavaScript cannot forbid it, so React makes a **contract** with you:

1. A component only reads its props.
2. With the same props it returns the same JSX.

In development React helps a little. It freezes the props object, so `props.price = 100` throws an error. But it freezes only the outer layer. `props.dish.price = 100` still works, and that is exactly why you need to know the rule.

In return for the contract, React may call your components whenever it likes, skip them, or call them twice. Everything fast and modern in React is built on that.

The picture shows a component that breaks the contract, and then one that keeps it.

[picture]

## Props are the arguments of a component

A component is a function, and functions take arguments. The parent writes them like HTML attributes. The child receives them together in one object, and usually unpacks it at once.

```tsx run
type DishProps = { name: string; price: number; spicy?: boolean }

function Dish({ name, price, spicy = false }: DishProps) {
  return (
    <div className="card">
      <h3>{name}</h3>
      <p>₹{price}</p>
      <p>{spicy ? 'Hot' : 'Mild'}</p>
    </div>
  )
}

export default function App() {
  return (
    <div className="grid">
      <Dish name="Paneer thali" price={190} />
      <Dish name="Kolhapuri curry" price={220} spicy />
      <Dish name="Curd rice" price={120} />
    </div>
  )
}
```

- Text can go in quotes. Everything else goes in braces: `price={190}`.
- `spicy` alone means `spicy={true}`.
- `spicy = false` is a default. It is used when the prop is missing or `undefined`, but not when it is `null` or `0`.

## Children: what you put between the tags

`<div>` can contain anything. Your components can too. Whatever stands between the opening and the closing tag arrives as a prop called `children`.

```tsx run
import type { ReactNode } from 'react'

function Box({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      {children}
    </section>
  )
}

export default function App() {
  return (
    <>
      <Box title="Lunch">
        <p>Ready at 12:30.</p>
      </Box>
      <Box title="Dinner">
        <p>The kitchen is closed.</p>
        <button>Tell me when it opens</button>
      </Box>
    </>
  )
}
```

`Box` is a picture frame. It does not know or care which picture you put in it. You will use this idea again and again.

## Props are read-only

A child must never change its props. They belong to the parent. When the child needs different values, the parent passes new ones. When the page must react to a person, you use **state**, which comes in chapter [[events]].

Compare it with a letter. You can read it and act on it, but you do not cross out words and pretend that the sender wrote it differently.

## Pure means: same input, same result

A recipe is pure. The same ingredients give the same dish every time, and cooking it does not change the shop you bought them from.

React assumes that all your components are recipes like this. While rendering, a component must:

- **Mind its own business.** It does not change objects or variables that existed before the render.
- **Give the same output for the same input.** Same props, state and context, same JSX.

This component breaks the rule:

```tsx run
let guest = 0

function Cup() {
  guest = guest + 1 // changes something outside
  return <p className="card">Tea for guest {guest}</p>
}

export default function App() {
  return (
    <>
      <Cup />
      <Cup />
      <Cup />
    </>
  )
}
```

Change any text and look at the numbers. Now imagine that React renders one cup twice, which it is allowed to do. The result depends on how often and in which order React calls it. Repair it by passing the number: `<Cup guest={1} />`.

## Local changes are fine

You may change things that you created during **the same** render. Nobody else can see them.

```tsx
function Tray() {
  const cups = []            // created now, by this render
  for (let i = 1; i <= 3; i++) cups.push(<Cup key={i} guest={i} />)
  return cups
}
```

Watch out for array methods. `reverse()`, `sort()` and `push()` change the array itself. On props, use `toSorted()`, `toReversed()` or a copy.

## Where side effects go, and why React cares

Saving, sending, changing the title of the page: these are **side effects**. They belong in event handlers, because handlers do not run during rendering. For the few that no event starts, there are effects, in chapter [[effects]].

Purity gives React its freedom. It can skip a component when the input is the same, stop in the middle and start again, or render on a server. In development, **Strict Mode** calls each component twice to reveal impure ones early. Chapter [[strict-mode]] shows how to read its hints.

## When it goes wrong

- **"Cannot assign to read only property 'price'."** You wrote to a prop. Put the new value into a variable: `const sale = price - 20`.
- **Every prop is `undefined`.** You wrote `function Dish(name, price)`. A component gets **one** argument, the props object. Unpack it: `function Dish({ name, price })`.
- **A price such as "19010" appears.** `price="190"` is text, and text plus a number joins the two. Write `price={190}`.
- **"Objects are not valid as a React child."** You put a whole object between the tags, `{dish}`. Show one of its fields: `{dish.name}`.

## Words to know

- **Props**: the read-only inputs of a component.
- **Children**: the prop that holds everything between the opening and the closing tag.
- **One-way data flow**: data goes from parent to child and never back.
- **Pure function**: same input, same output, and nothing outside is changed.
- **Side effect**: anything that a function does besides returning a value.
- **Strict Mode**: a helper for development. It calls components twice to find impure ones.

## Try it yourself

1. In the first React example, add a prop `soldOut`, and show a badge "Sold out" if it is true. Which lines in `App` have to change?
2. Repair the example with the tea. Delete the variable `guest`, and give each `Cup` its number as a prop.
3. Give `Box` a second opening: a prop `footer` that accepts JSX. Put a button into it.

## Recap

- Props flow from parent to child, like arguments.
- `children` is whatever stands between the tags.
- Never change props, or anything that existed before the render.
- Side effects belong in event handlers, not in rendering.
