# State is a snapshot

State looks like a variable, but it does not behave like one. Setting it does not change the value you already have. It asks for a new render, with a new value. This one idea explains many "React is strange" moments.

## The concept

An ordinary variable is a box. You open it and put something else in, and everybody who looks into it sees the new thing. State is not a box. For each render React hands your function a **value**, and within this render it never changes.

Setting state does not open a box either. It is a **request**: "Please call me again, with this value."

## What you will learn

- Why a state variable keeps its old value after `set…`
- Why timers and handlers can see old values, and when that is right
- What batching is
- When you need an updater function

## In plain JavaScript

```js run
const root = document.getElementById('root')
root.innerHTML = `
  <p>To: <b>Asha</b></p>
  <button id="send">Send "Lunch is ready"</button>
  <button id="switch" class="quiet">Switch to Ravi</button>
  <p id="result" class="ok"></p>`

let to = 'Asha'
document.getElementById('switch').onclick = () => {
  to = 'Ravi'
  root.querySelector('b').textContent = to
}
document.getElementById('send').onclick = () => {
  setTimeout(() => { // the network needs two seconds
    document.getElementById('result').textContent = `Sent to ${to}`
  }, 2000)
}
```

Press "Send" and quickly "Switch to Ravi". The message goes to Ravi, although the button was pressed for Asha. A variable only knows the newest value. What was true at the moment of the click is lost, unless you copy it by hand.

## How React solves it

In React the same code sends the message to Asha. Each render is a new call of your function, and a new call has its own variables. In `const [to, setTo] = useState('Asha')`, the word `const` is meant seriously. The handler that was made in this render remembers the `to` of this render. JavaScript calls this a **closure**. React needs no trick for it.

So where does the state live, if not in your function? React keeps it outside, next to its own notes about this component. `useState` only hands you the value for the current render.

| | Variable with `let` | State |
| --- | --- | --- |
| Right after changing it | the new value | the old value, until the next render |
| A running timer sees | the newest value | the value of its own render |
| The page | does not change | is rendered again |

## Every render takes a photograph

When React calls your component, it hands over the state **of that moment**. The JSX, the variables and the event handlers are all made from that one photograph.

A photo does not change when the people in it move. If you want to see the new position, you take a new photo. In React the new photo is the next render.

```tsx run
import { useState } from 'react'

export default function App() {
  const [lunches, setLunches] = useState(0)

  function handleClick() {
    setLunches(lunches + 1)
    console.log('Inside the handler:', lunches)
  }

  console.log('Rendering with:', lunches)
  return <button onClick={handleClick}>{lunches} lunches</button>
}
```

Click once and read the console. The handler still says `0` after setting `1`. It belongs to the photo in which `lunches` was 0. Then the new render says `1`.

## Setting twice with the same photo

Inside one handler `lunches` never changes. So this adds one, not three:

```tsx
// lunches is 0 in this photo
setLunches(lunches + 1)   // setLunches(0 + 1)
setLunches(lunches + 1)   // setLunches(0 + 1)
setLunches(lunches + 1)   // setLunches(0 + 1)
```

A useful trick: read the code and replace the variable with its value. What remains is what React hears.

## Time does not help

A timer that you start in a handler also keeps the old photo. It may run five seconds later, when the page shows something else. It still sees the value from the render that created it.

Often that is exactly what you want. If somebody presses "Send to Asha" and then switches to Ravi, the message must still go to Asha.

If you need the new value in the same handler, save it in a variable first: `const next = lunches + 1`.

## React waits until the handler is finished

A good waiter does not run to the kitchen after each word. They listen to the whole order first, and you can still change your mind. React does the same. It runs your whole handler, collects all updates, and then renders **once**. This is called **batching**.

So three different `set` calls in one click cause one render, and the page never shows a half-finished state.

## Updater functions: "take what is there, and add one"

If the next value depends on the last one, pass a function. React puts it in a queue and calls it with the newest value.

```tsx run
import { useState } from 'react'

export default function App() {
  const [likes, setLikes] = useState(0)

  function withValue() {
    setLikes(likes + 1)
    setLikes(likes + 1)
  }
  function withUpdater() {
    setLikes((n) => n + 1)
    setLikes((n) => n + 1)
  }

  return (
    <>
      <h1>{likes} likes</h1>
      <div className="row">
        <button onClick={withValue}>Twice with a value</button>
        <button onClick={withUpdater}>Twice with an updater</button>
      </div>
    </>
  )
}
```

How React works through the queue when the state is 0:

- `setLikes(5)` means "replace with 5". The result is 5.
- `setLikes((n) => n + 1)` means "add one to whatever is there". The result is 6.
- `setLikes(42)` means "replace with 42". The result is 42.

Updaters run while React renders, so they must be **pure**: only calculate and return.

The picture shows both kinds of queue, step by step.

[picture]

## When it goes wrong

- **`console.log` right after `set…` shows the old value.** That is how it should be. Log in the body of the component instead, or keep the new value in a variable: `const next = count + 1`.
- **A counter with `setInterval` stops at 1.** The timer was created in the first render and sees 0 for ever. Use an updater: `setSeconds((s) => s + 1)`.
- **An updater runs twice in development.** Strict Mode checks whether it is pure. If the result is wrong, the updater changes something outside.
- **You want to scroll to a new element, but it is not there yet.** React updates the page after your handler. `flushSync` from `react-dom` forces it to happen at once. Use it rarely.

## Words to know

- **Snapshot**: the state, props and handlers of one render.
- **Closure**: a function remembers the variables of the place where it was created.
- **Stale closure**: a function that still uses values from an old render.
- **Batching**: React collects several updates and renders once.
- **Updater function**: `(old) => new`, for updates that depend on the last value.

## Try it yourself

1. Do not run it yet: the state is 0. What is the result of `setLikes(likes + 5)` followed by `setLikes((n) => n + 1)`? And the other way round? Then check it in the last example.
2. Write the example with the message in React. Who gets the message now?
3. Make a button that adds one after three seconds. Press it five times quickly, and make sure that the result is 5.

## Recap

- A render is a photograph. Its values never change.
- `set…` changes the next render, not the current variable.
- Handlers and timers keep the values of the render that created them.
- React collects all updates of a handler and renders once.
- Use an updater when the new value depends on the old one.
