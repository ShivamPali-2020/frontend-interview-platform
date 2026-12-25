# Profiling and the React Compiler

When an app is slow, everybody has a theory. The theories sound good, and most of them are wrong, because a computer spends its time in places where nobody expects it. This chapter shows how to get a number instead. And then, how much of the repair a tool can do for you.

## The concept

A good doctor does not write a prescription in the waiting room. They take your temperature, look closer at the place that hurts, treat **one** thing, and take the temperature again.

**Profiling** is the same for a program. You record what it does, and how long each part takes. Then you know where the time goes, and you repair only that.

The last step is the one that people forget. Without a second number, you do not know whether you have repaired anything.

## What you will learn

- How to find the slow place in a few steps
- Which tool answers which question
- How to read the numbers: how often, and how long
- What the React Compiler does for you, and what it cannot do

## In plain JavaScript

Three jobs for a list of 1,000 orders. Which one is the slowest? Decide before you press the button.

```js run
const root = document.getElementById('root')
root.innerHTML = '<button>Measure</button><ul></ul><p class="muted"></p>'
const [button, list, note] = root.children
let size = 1000

const jobs = {
  'Sort them by name': (orders) => [...orders].sort((a, b) => a.dish.localeCompare(b.dish)),
  'Build an element for each': (orders) => orders.map(() => document.createElement('li')),
  'Make a table: number → order': (orders) => orders.reduce((table, order) => ({ ...table, [order.id]: order }), {}),
}

button.onclick = () => {
  const orders = Array.from({ length: size }, (_, i) => ({ id: `order-${i}`, dish: `Dish ${(i * 617) % size}` }))
  list.innerHTML = ''
  for (const [name, job] of Object.entries(jobs)) {
    const start = performance.now()
    job(orders)
    list.innerHTML += `<li>${name} <b>${(performance.now() - start).toFixed(1)} ms</b></li>`
  }
  note.textContent = `With ${size} orders. Press again for twice as many.`
  size = size * 2
}
```

It is the innocent line with the three dots. `{ ...table }` copies the whole table for every single order. Twice as many orders are therefore not twice as slow, but about four times. With ten orders on your own computer, you will never notice.

`performance.now()` before and after, and you know it. For your own code, this is often enough.

## How React solves it

In React, there is a difficulty: **you** do not call your components. React does. So React has to hold the stopwatch, and it does so with `<Profiler>`. Wrap a part of the page in it, and it reports after every update how long this part took.

```tsx run
import { memo, Profiler, useState } from 'react'

const report = (id: string, phase: string, actual: number, base: number) =>
  console.log(`${id}: ${actual.toFixed(1)} ms of ${base.toFixed(1)} ms`)

function Menu() {
  const dishes = Array.from({ length: 2000 }, (_, i) => `Dish ${i + 1}`)
  return <p className="muted">{dishes.map((dish) => <span key={dish}>{dish} </span>)}</p>
}
const CalmMenu = memo(Menu)

export default function App() {
  const [lunches, setLunches] = useState(1)
  return (
    <>
      <button onClick={() => setLunches(lunches + 1)}>{lunches} lunches</button>
      <Profiler id="Menu" onRender={report}><Menu /></Profiler>
      <Profiler id="Menu with memo" onRender={report}><CalmMenu /></Profiler>
    </>
  )
}
```

There are two numbers. The first one is what this update **really** took. The second one is what it would take if nothing could be skipped. When they are close together, everything was calculated again. When the first one is near zero, your memoization works.

## Which tool for which question

| Question | Tool |
| --- | --- |
| How long does this line take? | `console.time('sort')` and `console.timeEnd('sort')` |
| Which component is slow, and why did it render? | the Profiler of the React Developer Tools |
| What else does the browser do? | the Performance panel of the browser. In development, React adds its own tracks |
| How is it for real people? | measuring in their browsers, for example with the library `web-vitals` |

They go from the inside to the outside. When you search, go the other way: first the whole, then the part, then the line.

The lab uses the development version of React. So you can record this very page in the Performance panel of Chrome, and find "Scheduler ⚛" and "Components ⚛" below your clicks.

## How often, or how long?

A recording looks like a pile of bars, a **flame chart**. The width is time. What lies below was called by what lies above. Look for the widest bar, go down as long as one child is nearly as wide, and stop where it falls apart.

[picture]

At the bottom, there are two different diseases, and they need different medicine:

- **Many small bars.** Every single one is harmless, but there are hundreds. Do it less often: move state down, use `memo`, draw fewer rows.
- **One wide bar.** One function is slow. Make it faster, or do it at another time. `memo` only hides it.

So **time = how often × how long**. Always ask for both.

## Measure like somebody who wants to know

- **Development is slower than production.** React checks a lot of things for you there. Development is good for comparing, but only a production build tells you how fast it is. For that, there is a special version, `react-dom/profiling`.
- **Your computer is too good.** In the Performance panel, you can slow down the processor four or six times. That is closer to the phone of a customer.
- **One measurement is none.** The first run is often the slowest. Take several, and use the one in the middle.
- **Change one thing at a time.** After two changes you do not know which one it was.

When is it good enough? Google calls a page good if its answers to clicks and letters are visible within 200 milliseconds. This number is called **INP**, Interaction to Next Paint.

## The React Compiler

Much of the work "do it less often" is always the same: remember something, compare, skip. The **React Compiler** writes this for you, when your app is built. You write this:

```tsx
function Bill({ prices }) {
  const total = prices.reduce((sum, price) => sum + price, 0)
  return <b>₹{total}</b>
}
```

And it makes something like this:

```tsx
function Bill({ prices }) {
  const memory = memoryOfThisComponent()
  if (memory.prices !== prices) {
    memory.prices = prices
    memory.total = prices.reduce((sum, price) => sum + price, 0)
  }
  // … and the same again for <b>, which depends on total
}
```

Every value, every function and every piece of JSX gets such a memory, with exactly the right dependencies. It is a plugin for your build, and it works from React 17 on. When Meta switched it on in one of its shops, pages loaded up to 12% faster, and some interactions were more than 2.5 times as fast.

It has clear limits:

- **It avoids repetition. It does not make slow work fast.** The first render takes as long as before.
- **It needs components that follow the rules.** If it notices a broken rule, it leaves the component alone. It cannot notice everything, so switch on the lint rules of `eslint-plugin-react-hooks` first.
- **It does not draw less.** Ten thousand rows stay ten thousand rows. That is chapter [[long-lists]].

## When it goes wrong

- **React needs five milliseconds, and the page still feels slow.** Then it is not React. Look in the Performance panel for layout, for big pictures, or for a foreign script.
- **I cannot find a slow component.** There is none. There are 800 cheap ones. See above: many small bars.
- **It is fast here and slow at the customer.** Another device, more data, or both. Ask how many orders they have.
- **It is faster now, but nobody notices.** You have repaired something that did not matter. 40 milliseconds instead of 60 feel the same.

## Words to know

- **Profile**: a recording of what a program did, and for how long.
- **Flame chart**: a picture of a profile. The width is time.
- **`actualDuration`** and **`baseDuration`**: what an update took, and what it would take without any skipping.
- **INP**: how long the slowest answers of a page take, measured at real people.
- **React Compiler**: a build step that adds memoization.

## Try it yourself

1. Repair the table in the first example, so that 8,000 orders take less than a few milliseconds.
2. In the second example, give `CalmMenu` a prop `tags={[]}`. What do the two numbers say now, and why?
3. Record the second example in the Performance panel. Find your click, and the bar for `Menu` below it.

## Recap

- First a number, then a theory, then one change, and then the number again.
- Time is how often × how long. The two need different medicine.
- Only production tells how fast it is. Development is for comparing.
- The compiler removes repetition. Slow work stays slow, and too much stays too much.
