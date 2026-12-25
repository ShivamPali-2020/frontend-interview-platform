# Effects: synchronizing with the outside

Some things live outside React: a chat connection, a map, a video player, the title of the page. An **effect** keeps such a thing in step with your component. Effects are powerful, and the most misused part of React. So we go slowly.

## The concept

The word to remember is **synchronisation**. An effect does not say: "Run this code when the component appears." It says: "**While** this component shows the city Pune, there must be a connection to Pune."

The light in a fridge works like this. It is not one step in a list of steps. It is on while the door is open, however often you open and close it.

## What you will learn

- What effects are for, and what they are not for
- How dependencies and cleanup belong together
- How to write an effect that may run any number of times
- What to do if an effect runs too often

## In plain JavaScript

```js run
const root = document.getElementById('root')
root.innerHTML = '<button>Open the clock</button><div></div><p class="muted">0 ticks</p>'
const [button, place, text] = root.children
let open = false
let ticks = 0

button.onclick = () => {
  open = !open
  button.textContent = open ? 'Close the clock' : 'Open the clock'
  place.innerHTML = open ? '<h1>12:30</h1>' : ''
  if (open) {
    setInterval(() => { text.textContent = `${++ticks} ticks` }, 500)
  }
  // Who stops it?
}
```

Open and close the clock a few times. The ticks get faster and faster, because each opening starts another timer, and nothing stops the old ones. The code that starts something and the code that removes the element are in different places, so the stop is easily forgotten. In a real app these are connections, listeners and memory.

## How React solves it

An effect holds both halves in one place: how to start, and how to stop. React decides when to call them.

| What happens | What React calls |
| --- | --- |
| The component appears | start |
| It renders, and no dependency has changed | nothing |
| It renders, and a dependency has changed | stop with the old values, then start with the new ones |
| The component disappears | stop |

You never have to write: "If it is already running, stop it first." These are the moments from chapter [[lifecycle]], seen from the side of the effect.

## Three kinds of code in a component

- **Rendering** calculates JSX. It must be pure.
- **Event handlers** react to a person: a click, a letter, a submit.
- **Effects** run because the component **is on the screen**, not because somebody did something.

Sending a message is an event, because a person pressed a button. Being connected to the chat is an effect. It does not matter how the person got to the page. While they are there, there must be a connection.

## Write an effect

An effect runs **after** React has updated the page.

```tsx run
import { useEffect, useState } from 'react'

export default function App() {
  const [count, setCount] = useState(0)
  const [name, setName] = useState('')

  useEffect(() => {
    document.title = `${count} orders`
    console.log('Effect: the title is now', document.title)
  }, [count])

  return (
    <>
      <button onClick={() => setCount(count + 1)}>{count} orders</button>
      <label>Name <input value={name} onChange={(e) => setName(e.target.value)} /></label>
    </>
  )
}
```

Click the button and then type a name. Only the button makes the effect run, because only `count` is in the list at the end.

## The dependency array

The list tells React when it may **skip** the effect.

- `useEffect(fn)` runs after every render.
- `useEffect(fn, [])` runs when the component appears.
- `useEffect(fn, [city])` runs when it appears, and after renders in which `city` is different.

You do not choose the dependencies. Your code does. Every prop, state or value from the component body that the effect reads belongs in the list, and the linter checks it. If you do not like the list, change the **code**, not the list.

## Cleanup: undo what you did

If an effect starts something, it must return a function that stops it. Like a phone call: whoever dials must also hang up.

```tsx run
import { useEffect, useState } from 'react'

function Clock({ every }: { every: number }) {
  const [ticks, setTicks] = useState(0)
  useEffect(() => {
    console.log('start, every', every, 'ms')
    const id = setInterval(() => setTicks((n) => n + 1), every)
    return () => {
      console.log('stop, every', every, 'ms')
      clearInterval(id)
    }
  }, [every])
  return <h1>{ticks}</h1>
}

export default function App() {
  const [every, setEvery] = useState(1000)
  const [shown, setShown] = useState(true)
  return (
    <>
      {shown && <Clock every={every} />}
      <div className="row">
        <button onClick={() => setEvery(every === 1000 ? 300 : 1000)}>Change speed</button>
        <button className="quiet" onClick={() => setShown(!shown)}>{shown ? 'Remove' : 'Show'}</button>
      </div>
    </>
  )
}
```

React calls the cleanup before the effect runs again, and when the component disappears. Read the console: every "start" gets its "stop".

The picture shows an app with a live line to the kitchen of the chosen city.

[picture]

## Think in pairs, not in moments

Do not ask "is this mounting or updating?". Ask: **how do I start, and how do I stop?** If both are right, React may repeat them as often as it likes.

Strict Mode tests exactly this in development. It starts, stops and starts again. If something breaks, you forgot a cleanup. Do not hide it with a ref. Chapter [[strict-mode]] shows how to read these hints. The lab here runs without Strict Mode, so that the console is easier to read.

## When an effect runs too often

Three causes explain almost every case. Here they are in short, and chapter [[effect-life]] goes through them one by one.

- **An object or function** made in the component is new on every render. Create it inside the effect, or outside the component.
- **State that you only read to change it:** use an updater, `setTicks((n) => n + 1)`.
- **A value that you want to read, but not react to:** put that part into an **Effect Event**.

```tsx
const onMessage = useEffectEvent((text: string) => {
  showMessage(text, theme)        // always the newest theme
})
useEffect(() => {
  const chat = connect(city, (text) => onMessage(text))
  return () => chat.close()
}, [city])                        // a new theme does not reconnect
```

## When it goes wrong

- **The effect runs in an endless loop.** It sets a state that is in its own list, or the list contains an object that is new in each render.
- **It runs twice in development.** Strict Mode checks your cleanup: start, stop, start. If that causes a problem, the cleanup is missing or incomplete.
- **It works with old values.** A dependency is missing from the list. Do not silence the linter. It is right almost every time.
- **"useEffect must not return anything besides a function."** You made the effect itself `async`. Define an async function inside, and call it.
- **The page jumps for a moment.** You measure and move something after it was painted. `useLayoutEffect` runs before painting. Use it only for measuring, as in chapter [[layout-effects]].

## Words to know

- **Effect**: code that synchronises a component with something outside.
- **Setup and cleanup**: start and stop.
- **Dependencies**: all values from the component that the effect reads.
- **Reactive value**: a prop, a state, or anything calculated from them. It can change between renders.
- **Effect Event**: a function made with `useEffectEvent`. It reads the newest values without being a dependency.

## Try it yourself

1. In the example with the clock, delete the cleanup and change the speed a few times. Explain what you see.
2. Write a component that shows the width of the window. Listen to `resize`, and remove the listener in the cleanup.
3. Let the Escape key set the counter of the first example back to 0. Which dependencies does this effect need?

## Recap

- Effects synchronise with something outside React.
- The list contains everything that the effect reads. It is not a wish list.
- Whatever you start, stop it in the cleanup.
- If nothing outside is involved, you probably need no effect. Chapter [[no-effect]] is about that.
