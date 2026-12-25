# Strict Mode and pure rendering

In development, React does some things twice: it calls your components twice, and it starts, stops and starts your effects. That looks like a bug in React. It is a test, and it is free. This chapter shows what it tests, how to read its signs, and what it cannot find.

## The concept

An electrician has installed a lamp. They do not only switch it on. They switch it on, off, and on again. If the lamp is fine, this changes nothing. If something is loose, they want to know now, and not when you have moved in.

**Strict Mode** is this electrician. It repeats what React may repeat anyway. If your code is right, you notice nothing except a second line in the console. If something is wrong, you see two of something, or a number that runs too fast.

## What you will learn

- What React does twice, and when
- How to find an impure render and a missing cleanup by their signs
- Which repairs only hide the problem
- What Strict Mode cannot find, and what can

## In plain JavaScript

You can use the same trick for any function. Call it twice with the same input, and compare.

```js run
const root = document.getElementById('root')
const extras = ['Spoon']

function firstTry(dish) {
  extras.push('Free pickle')        // changes something outside
  return [dish, ...extras].join(', ')
}

function secondTry(dish) {
  return [dish, ...extras, 'Free pickle'].join(', ')
}

function test(fn) {
  extras.length = 1
  const [first, second] = [fn('Rajma'), fn('Rajma')]
  root.innerHTML += `<div class="card"><h3>${fn.name}: ${first === second ? 'the same twice' : 'different!'}</h3><p>${first}</p><p>${second}</p></div><br>`
}

test(firstTry)
test(secondTry)
```

If you call `firstTry` only once, it looks perfect. The second call reveals it. You do not need to know what the function is for. "Same input, same result, nothing changed outside" is called **pure**, and you can test it from the outside.

## How React solves it

React builds this test in. You put `<StrictMode>` around your app, in the file that starts it:

```tsx
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

From then on, React does this **in development**:

| React repeats | How | It finds |
| --- | --- | --- |
| your component, and functions that you pass to `useState`, a setter, `useMemo` or `useReducer` | calls them twice, and uses one result | impure rendering |
| effects of a component that appears | start, stop, start | a missing cleanup |
| functions that you pass to `ref` | the same | a missing cleanup |

It also warns about old APIs that will disappear. In production, none of this happens. Your visitors pay nothing for it.

## Watch it work

Tick the box, and compare the console.

```tsx run
import { StrictMode, useEffect, useState } from 'react'

function Bill() {
  const [lunches, setLunches] = useState(1)
  console.log('render with', lunches)

  useEffect(() => {
    console.log('effect: start')
    return () => console.log('effect: stop')
  }, [])

  return (
    <p className="card">
      {lunches} lunch <button onClick={() => setLunches(lunches + 1)}>+</button>
    </p>
  )
}

export default function App() {
  const [strict, setStrict] = useState(false)
  return (
    <>
      <label>
        <input type="checkbox" checked={strict} onChange={() => setStrict(!strict)} /> Strict Mode
      </label>
      {strict ? <StrictMode><Bill /></StrictMode> : <Bill />}
    </>
  )
}
```

With Strict Mode, "render" comes twice each time. The effect starts, stops and starts when the component appears, but not after the plus button, because then the component is only updated. And on the page nothing is different. This component passes the test.

The other examples in this course run without Strict Mode, so that every line appears once and you can count. In your own projects, leave it on.

## Sign one: there are two of something

Rendering must be pure, because React may call your component whenever it wants: again, earlier, or without using the result. If a component changes something that existed before the call, each call leaves a trace.

[picture]

Without Strict Mode, the first version shows one pickle and looks right. The mistake appears weeks later, when somebody adds a button and the component renders more often. With Strict Mode, you see two pickles on the first day.

The repair is always the same: **make something new instead of changing something old.** What you create during the render belongs to you, and you may change it. Everything that comes from outside, such as props, state, or a variable of the module, you only read.

## Sign two: something runs too fast

When a component appears, React starts its effects, stops them, and starts them again. With a cleanup, exactly one is left. Without it, there are two.

```tsx run
import { StrictMode, useEffect, useState } from 'react'

function Clock() {
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000)
    // return () => clearInterval(timer)
  }, [])
  return <h1>{seconds} seconds</h1>
}

export default function App() {
  const [shown, setShown] = useState(false)
  return (
    <StrictMode>
      <button onClick={() => setShown(!shown)}>{shown ? 'Close' : 'Open the clock'}</button>
      {shown && <Clock />}
    </StrictMode>
  )
}
```

Open the clock. It counts in steps of two, because two timers are running. Remove the slashes in front of the cleanup, and it is right.

Why does React do this? Because "stop and start again" is normal life for an effect. It happens when a dependency changes, when somebody leaves the page and comes back, and when a hidden part of the page is shown again. Whatever survives start, stop, start will survive all of these.

## Three repairs that repair nothing

- **Removing Strict Mode.** The lamp is still loose. Now nobody tests it.
- **A flag that lets the effect start only once**, such as `if (started.current) return`. Now there is one timer, and it looks right. But nobody stops it when the component goes. And if somebody adds the cleanup later, nothing runs at all: React stops the effect once, and the flag blocks the new start.
- **"It is only in development."** The sign is only in development. The mistake is everywhere.

Ask instead: what would happen if somebody left this page and came back? If the answer is "the same as in Strict Mode", you have found a real bug.

One case is harmless: an effect that loads data sends two requests in development. If its cleanup ignores the first answer, as in chapter [[races]], everything is right.

## What it cannot find

Strict Mode does not **compare** the two results. It only gives you a chance to see the difference. If a component shows `Math.random()`, nothing is reported, because you never see the first number.

For this there is the linter. The recommended rules of `eslint-plugin-react-hooks` know functions that are never pure, such as `Math.random()` and `Date.now()`, and they notice when you change a prop or a state. Neither of the two finds slow code, late answers, or wrong dependencies that somebody has silenced.

## When it goes wrong

- **Everything in the console appears twice.** That is the test. If you have the React DevTools, the second line is grey.
- **Every new entry is in the list twice.** The function that you pass to the setter changes the old list: `list.push(entry); return list`. Return a new one.
- **A timer runs at double speed.** The effect has no cleanup.
- **It works on my computer, but not on yours.** One of you has Strict Mode, or a production build. Do not switch it off. Be glad about the better test.
- **The effects do not start twice, although I use Strict Mode.** It is not at the top of the app, and the component was there from the beginning. Then React leaves this test out.

## Words to know

- **Strict Mode**: a component that switches on extra tests in development.
- **Pure**: same input, same result, and nothing outside has changed.
- **Side effect**: everything that a function does besides returning a result.
- **Mutation**: changing an existing object or list instead of making a new one.

## Try it yourself

1. Write a component that pushes a line into a list from its props, and look at it with and without Strict Mode. Then repair it.
2. In the example with the clock, block the second start with a ref instead of adding the cleanup, and print a line at every tick. Open the clock and close it. What is repaired, and what still runs?
3. Show the time of the first render with `useState(() => new Date().toLocaleTimeString())`. Why is this allowed, and `new Date()` in the body is not?

## Recap

- In development, Strict Mode calls components twice, and starts, stops and starts effects.
- Two of something means: the render changes something outside. Too fast means: a cleanup is missing.
- Repair the cause. A flag, or removing Strict Mode, only removes the sign.
- It tests, but it does not compare. The linter finds the rest.
