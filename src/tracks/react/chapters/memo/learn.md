# Memoization: skip what has not changed

"Memoize" means: remember the last result, and use it again when the input is the same. React has three tools for it. They work together, and one weak link makes all of them useless. That is why `memo` so often does nothing.

## The concept

Think of a cook who has just made a sauce. The next guest orders the same, so the cook takes what is already there. That is memoization, and it is always a **trade**. You need space for the sauce, and you must check that the order is really the same. If the dish is only a glass of water, checking takes longer than pouring a new one.

## What you will learn

- What `memo`, `useMemo` and `useCallback` do, and how they belong together
- Why one new object makes all of them useless
- How to find out whether they help
- What the React Compiler changes

## In plain JavaScript

The whole idea fits into a few lines, without React.

```js run
const root = document.getElementById('root')
const line = (text) => { root.innerHTML += `<p class="card">${text}</p>` }

function memoize(fn) {
  let lastInput, lastResult
  return (input) => {
    if (input === lastInput) return lastResult
    lastInput = input
    lastResult = fn(input)
    return lastResult
  }
}

const cheapest = memoize((prices) => {
  line('<b>Calculating…</b>')
  return Math.min(...prices)
})

const prices = [190, 120, 90]
line(`First call: ${cheapest(prices)}`)
line(`Same array: ${cheapest(prices)}`)
line(`A copy with the same numbers: ${cheapest([...prices])}`)
```

The second call is free. The third one calculates again, although the numbers are the same, because a copy is a **different** array. Remember this third line. It is behind almost every problem in this chapter.

## How React solves it

A function like this has one memory for the whole app. But a component can be on the page a hundred times. React keeps one memory for **each copy** of a component, and clears it when the component disappears.

- **`memo(Component)`** remembers the last props and the last result.
- **`useMemo(fn, deps)`** remembers a value.
- **`useCallback(fn, deps)`** remembers a function.

In plain JavaScript you would rarely need the last one. Here you do, because a component function runs again and again, and creates all its objects and functions anew each time.

## `memo`: skip a component

`memo` wraps a component. Before rendering it, React compares the new props with the last ones, one by one. If all are the same, it skips the component.

```tsx run
import { memo, useState } from 'react'

const Dish = memo(function Dish({ name, tags }: { name: string; tags?: string[] }) {
  console.log('rendered:', name)
  return <li>{name} {tags?.map((tag) => <span key={tag} className="badge">{tag}</span>)}</li>
})

export default function App() {
  const [n, setN] = useState(0)
  return (
    <>
      <button onClick={() => setN(n + 1)}>Render App ({n})</button>
      <ul>
        <Dish name="Curd rice" />
        <Dish name="Paneer thali" tags={['new']} />
      </ul>
    </>
  )
}
```

Press the button. "Curd rice" is skipped. "Paneer thali" renders every time, although it looks the same. The next step explains why.

## Same content is not the same thing

React compares with `Object.is`. Two texts with the same letters are equal. Two arrays with the same content are not: `['new']` creates a new array each time it runs.

It is a guard who does not read your badge but asks: is this the **same** badge as yesterday? An exact copy does not pass.

- **Safe props:** strings, numbers, booleans.
- **New on every render:** `{ … }`, `[ … ]`, `() => …`, and JSX such as `<Icon />`.

The easiest cure is often no Hook at all: pass simple values, or move the constant out of the component.

## `useMemo`: keep a value

`useMemo` runs a calculation and keeps the result until one of its dependencies changes. It has two uses: to avoid slow work, and to give a memoized child the same object again.

```tsx
const visible = useMemo(() => filterDishes(dishes, query), [dishes, query])
```

Is it slow? Measure with `console.time`. As a rough guide from the docs: from about one millisecond it can be worth it. Below that, `useMemo` only makes the code harder to read.

## `useCallback`: keep a function

A function that you pass to a memoized child must be the same function too. `useCallback(fn, deps)` is a short form of `useMemo(() => fn, deps)`.

```tsx run
import { memo, useCallback, useState } from 'react'

const Row = memo(function Row({ id, liked, onLike }: { id: number; liked: boolean; onLike: (id: number) => void }) {
  console.log('row', id)
  return <li><span>Dish {id}</span><button aria-pressed={liked} onClick={() => onLike(id)}>{liked ? '♥' : '♡'}</button></li>
})

export default function App() {
  const [liked, setLiked] = useState<number[]>([])

  const handleLike = useCallback((id: number) => {
    setLiked((old) => (old.includes(id) ? old.filter((x) => x !== id) : [...old, id]))
  }, [])

  return <ul>{[1, 2, 3].map((id) => <Row key={id} id={id} liked={liked.includes(id)} onLike={handleLike} />)}</ul>
}
```

One click, one row in the console. Three things had to be right: `memo` on the row, a stable function, and simple props. The updater `(old) => …` lets the function do without `liked` in its dependencies, so it never has to change.

Now remove `useCallback` and click again.

[picture]

## `memo` does not stop everything

A memoized component still renders when its **own** state changes, or when a **context** that it reads changes. `memo` only looks at props.

And it is an optimisation, not a guarantee. Your app must also be correct without it.

## The React Compiler does this for you

The React Compiler is a build step that adds memoization automatically, more finely than you would by hand. With it, you write ordinary code and need these three tools rarely, for example for an exact dependency of an effect. It relies on the rules of React: components must be pure.

Many codebases do not use it yet, and interviewers ask about the tools. So know both. Chapter [[profiling]] looks at what the compiler makes of your code.

## When it goes wrong

- **`memo` is there, and the component renders anyway.** One prop is new each time: an object, an array, a function, or JSX as `children`.
- **The remembered function uses old values.** A dependency is missing from its list.
- **The code became slower.** You memoized cheap things, and now you pay for comparisons that save nothing.
- **A component with your own comparison function shows old data.** The second argument of `memo` forgot a prop, often a function. Repair the props instead of the comparison.

## Words to know

- **Memoization**: using a stored result when the input is the same.
- **Referential equality**: two variables point to the very same object.
- **Stable reference**: an object or function that stays the same from render to render.
- **React Compiler**: a build step that adds memoization for you.

## Try it yourself

1. In the first React example, make "Paneer thali" silent in two ways: once without any Hook, and once with `useMemo`.
2. In the second example, pass `onLike={(id) => handleLike(id)}`. What happens in the console, and why?
3. Add a slow calculation to one of the examples, and measure it with `console.time` with and without `useMemo`.

## Recap

- `memo` compares props by identity, not by content.
- `useMemo` keeps a value, `useCallback` keeps a function.
- They work only as a chain: one new object breaks it.
- First restructure, then measure, then memoize. Or let the compiler do it.
