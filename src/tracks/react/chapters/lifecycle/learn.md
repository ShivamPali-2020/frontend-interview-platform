# Lifecycle: mount, update, unmount

Every component on the screen has a life. It appears, it changes, and at some point it goes away. If you know what React **keeps** and what it **forgets** at these three moments, many surprises with state and effects explain themselves.

## The concept

Think of a guest in a hotel. They check in and get an empty room. While they stay, the towels change every day, but their things stay where they are. Then they check out, and the room is emptied. If the same person comes back next month, the room is empty again.

A component lives like this guest:

- **Mount**: it appears on the page. It begins with a fresh state.
- **Update**: it is still there, and something has changed. Its state stays.
- **Unmount**: it leaves the page. Its state is thrown away.

These three moments together are called the **lifecycle** of a component.

## What you will learn

- What happens at mount, update and unmount, and in which order
- What React keeps during a life, and what is gone at the end
- Why rendering and mounting are not the same
- How to find the same moments in Hooks and in class components

## In plain JavaScript

Without React, you write a piece of code for each of the three moments.

```js run
const root = document.getElementById('root')
root.innerHTML = '<button>Order arrives</button> <button class="quiet">Rider gets closer</button> <button class="quiet">Delivered</button><div></div>'
const [arrive, closer, deliver, place] = root.children
let card
let minutes

arrive.onclick = () => {      // it appears
  minutes = 12
  card = document.createElement('p')
  card.textContent = `Rider: ${minutes} min`
  place.append(card)
}

closer.onclick = () => {      // it changes
  minutes = minutes - 1
  card.textContent = `Rider: ${minutes} min`
}

deliver.onclick = () => {     // it goes away
  card.remove()
}
```

Click "Rider gets closer" before an order has arrived. It is an error, because there is no card yet. Now click "Order arrives" twice. There are two cards, and only the second one can still change. The code for each moment is short. The hard part is that **you** must know, at every click, which moment it is.

## How React solves it

In React you do not write three pieces of code. You describe how the page should look **now**. React compares this with the page from a moment ago, and finds out by itself which moment it is.

| Before, the component was | Now it is | So React |
| --- | --- | --- |
| not there | there | mounts it |
| there | there | updates it |
| there | not there | unmounts it |

You never call "mount" yourself. You write `{order && <Rider />}`, and the rest follows from it.

## One life in slow motion

Press "Mount", then "Update" a few times, and then "Unmount". In the middle column you see what runs in a component with Hooks, and on the right what runs in a class. Nothing here happens at random. The order is always the same.

[picture]

Three things are worth remembering:

- **Your function runs at the mount and at every update.** It describes the page and does nothing else.
- **Effects come later**, when the page has already changed.
- **Every start gets its stop.** Before an effect starts again, the old one is cleaned up. When the component goes, the last one is cleaned up, too.

## Rendering is not mounting

People mix up these two words all the time, and many bugs begin there. **Rendering** means: React calls your function. **Mounting** means: the component appears on the page. A component mounts once in its life, and renders as often as something changes.

```tsx run
import { useEffect, useState } from 'react'

function Rider({ minutes }: { minutes: number }) {
  const [since] = useState(() => new Date().toLocaleTimeString())
  console.log('render:', minutes, 'min')

  useEffect(() => {
    console.log('mounted')
    return () => console.log('unmounted')
  }, [])

  return <p className="card">{minutes} min. On the page since {since}.</p>
}

export default function App() {
  const [order, setOrder] = useState(false)
  const [minutes, setMinutes] = useState(12)
  return (
    <>
      <button onClick={() => setOrder(!order)}>{order ? 'Delivered' : 'Order arrives'}</button>{' '}
      <button className="quiet" onClick={() => setMinutes(minutes - 1)}>Rider gets closer</button>
      {order && <Rider minutes={minutes} />}
    </>
  )
}
```

Let an order arrive and bring the rider closer a few times. The console says "render" each time, but "mounted" only once. The time does not change either, because the first value of a state is only used at the mount. Then deliver the order, wait a second, and let the next one arrive. Now the time is new: this is **another life**.

Do you see what the last button does while there is no order? `App` renders, but nobody calls `Rider`. A component that is not on the page has no life, and costs nothing.

## What starts an update

There are three reasons:

1. Its own state has changed.
2. The component above it has rendered.
3. A context that it reads has changed.

New props are not a reason of their own. They come from the component above, so it has rendered already. Chapter [[rendering]] looks at this more closely.

## What goes when a component goes

An unmount is final. These things end with it:

- its state and its refs
- its elements, with everything that somebody has typed, marked or scrolled in them
- all components inside it, with **their** state
- its effects, after their cleanup has run

And this stays: the state of the components **above** it, and everything that lives outside React, such as the address, `localStorage` or the server.

So there are two questions when you choose a place for a state. Chapter [[lifting]] had the first one: "who needs it?" The second is: **"how long must it live?"** A state lives exactly as long as its component.

## The same moments in Hooks and in classes

Before 2019, only classes could have state, and each moment had its own method. You will still meet these names in older code, and in almost every interview.

| Moment | With Hooks | In a class |
| --- | --- | --- |
| The first state | `useState(first)` | `constructor()` |
| Describe the page | the function itself | `render()` |
| After the mount | `useEffect(start, [])` | `componentDidMount()` |
| After an update | `useEffect(start, [value])` | `componentDidUpdate()` |
| At the end | the function that the effect returns | `componentWillUnmount()` |

The table helps you to read old code, but it is not a good recipe for new code. With Hooks you do not ask "what do I do at the mount?". You ask "what must be in step with this component, and how do I stop it?" Chapter [[effects]] is about that, and chapter [[class-components]] is about classes.

## When it goes wrong

- **My text is gone after I went to another tab and back.** The tab was unmounted, and its state with it. Move the state up into a component that stays, or hide the tab instead of removing it.
- **`mounted` is printed twice.** In development, Strict Mode mounts a component, unmounts it and mounts it again, to test your cleanup. Chapter [[strict-mode]] explains why this helps you.
- **The first value does not follow the prop.** `useState(props.price)` reads the prop only at the mount. After that, the state goes its own way.
- **Something still runs, although the component has gone.** A timer or a connection has no cleanup. React ends the component, but not the things that it started.
- **The component begins a new life at every letter I type.** It is defined inside another component. For React, it is a different component after every render.

## Words to know

- **Mount**: React puts a component on the page for the first time.
- **Update**: React renders a component again that is already there.
- **Unmount**: React removes a component and forgets its state.
- **Render**: React calls your function to learn how the page should look.
- **Lifecycle**: everything from the mount to the unmount.

## Try it yourself

1. In the example, add a like button to `Rider`, with its own state. Like the rider, deliver the order, and let a new one arrive. Explain what you see.
2. Move this state into `App`. What is different now, and which of the two is right for a like?
3. Replace `{order && <Rider … />}` with a `<div hidden={!order}>` around the rider. Which of the three moments no longer happens?

## Recap

- A component mounts, updates any number of times, and unmounts.
- Your function runs at the mount and at every update. The first value of a state counts only at the mount.
- With the unmount, state, refs and elements are gone. A new mount is a new life.
- Place a state where it lives as long as people need it.
