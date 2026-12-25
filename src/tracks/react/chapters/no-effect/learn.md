# You might not need an effect

Effects are a way **out** of React, to something it does not control. If nothing outside is involved, there is a simpler and faster way. Removing needless effects makes code shorter and free of a whole class of bugs.

## The concept

Think of React as a closed circle. Data goes in, a screen comes out, and events change the data. Most of your app lives inside this circle. An effect is a **door to the outside**. The docs call it an "escape hatch".

If you go out through the door and come straight back in, for example to calculate a total, you have made a detour. The result is right, but it comes one render too late, and it is harder to follow.

## What you will learn

- One question that decides between calculation, event and effect
- Why a calculation in an effect costs an extra render
- How to reset a component without an effect
- How to spot needless effects in a review

## In plain JavaScript

Why do so many people write too many effects? Because in plain JavaScript they had to.

```js run
const root = document.getElementById('root')
root.innerHTML = `
  <label>Price <input id="price" type="number" value="190"></label>
  <label>Lunches <input id="count" type="number" value="2"></label>
  <h3></h3>`
const price = document.getElementById('price')
const count = document.getElementById('count')

// "When one of them changes, calculate the total."
const update = () => {
  root.querySelector('h3').textContent = `Total: ₹${price.value * count.value}`
}
price.addEventListener('input', update)
count.addEventListener('input', update)
update()
```

Nothing happens by itself here, so you have to **listen** for changes. Translated word by word into React, that gives `useEffect(() => setTotal(price * count), [price, count])`. It is the right thought in the wrong place.

## How React solves it

In React the component function runs after **every** change of its state. Rendering already is the reaction. There is nothing to listen to:

```tsx
const total = price * count
```

| You want to | Do not use | Use |
| --- | --- | --- |
| calculate something | an effect and a state | a `const` while rendering |
| react to a click | an effect that watches the result | code in the handler |
| reset a component | an effect that clears the state | another `key` |
| tell the parent | an effect that calls `onChange` | a call in the handler |
| connect to something outside | code while rendering | an effect with cleanup |

## The question to ask

"**Why** does this code run?"

- Because the person **did** something: event handler.
- Because it **follows** from props or state: calculate it during rendering.
- Because the component is visible, and something **outside** must match: effect.

## Do not calculate in an effect

```tsx run
import { useEffect, useState } from 'react'

export default function App() {
  const [first, setFirst] = useState('Asha')
  const [last, setLast] = useState('Patil')
  const [full, setFull] = useState('')

  useEffect(() => {
    setFull(`${first} ${last}`)
  }, [first, last])

  console.log('render, full name:', full || '(empty)')
  return (
    <>
      <label>First <input value={first} onChange={(e) => setFirst(e.target.value)} /></label>
      <label>Last <input value={last} onChange={(e) => setLast(e.target.value)} /></label>
      <h2>{full}</h2>
    </>
  )
}
```

Type one letter. The console shows **two** renders, and the first one has the old name. React rendered, updated the page, ran the effect, and had to start again.

Now remove the state and the effect, and write `const full = first + ' ' + last`. One render, always right, three lines less.

The picture shows a list of dishes with a search field, first with an effect and then without.

[picture]

## Do not react to events in an effect

Suppose a message should appear after somebody adds a dish. In an effect that watches the cart, it also appears when the page loads with a saved cart. The effect sees **that** the cart has something in it. It cannot see **why**.

The click handler knows exactly why it runs. Put it there. If two handlers need the same thing, write a function and call it from both.

## Reset with a key, not with an effect

When the person opens another profile, the half-written comment should be gone. An effect that calls `setComment('')` first shows the wrong text for a moment. Give the component a key instead:

```tsx
<Profile key={userId} userId={userId} />
```

Another key means another person, so React starts with fresh state, also in all children.

## No chains

An effect sets a state, which triggers an effect that sets a state, and so on. Every link of the chain is another render, and the order is hard to follow. Like a line of dominoes, it falls even when you only wanted to touch the last one.

Calculate what you can during rendering, and set the rest together, in the one event handler that started it.

```tsx run
import { useState } from 'react'

export default function App() {
  const [cards, setCards] = useState(0)

  const round = Math.floor(cards / 3) + 1 // no state, no effect
  const over = round > 3

  function play() {
    const next = cards + 1
    setCards(next)
    if (next % 3 === 0) console.log(`Round ${next / 3} finished`)
  }

  return (
    <>
      <h2>{over ? 'Game over' : `Round ${round}`}</h2>
      <button disabled={over} onClick={play}>Play a card ({cards})</button>
    </>
  )
}
```

## Other cases where people reach for an effect

- **Telling the parent about a change:** call `onChange` in the same handler that sets the state. Or let the parent own the state.
- **Starting the app once:** put the code outside the components, in the main file.
- **Listening to an outside store:** `useSyncExternalStore` is made for it, as you will see in chapter [[state-tools]].
- **Fetching:** an effect is fine, with a cleanup, as in chapter [[races]].

## When it goes wrong

These are signs that an effect should not exist:

- **Each letter renders twice.** An effect calculates something and sets a state.
- **You need a ref such as `isFirstRender`.** The code belongs to an event, and not to the appearance of the component.
- **A field resets itself while somebody is typing.** An effect copies props into state.
- **You switched off the linter rule for dependencies.** The effect does not want to synchronise. It wants to react to one certain event.
- **One click starts a chain of five renders.** Effects set states that trigger other effects.

## Words to know

- **Escape hatch**: a way out of React for special cases.
- **External system**: anything that React does not control.
- **Effect chain**: effects that set states that trigger other effects.
- **Derived data**: values that are calculated while rendering.

## Try it yourself

1. Remove the state and the effect from the first React example, and compare the console.
2. In the card game, show "Gold!" on every fifth card. You need no new state.
3. Open one of your own projects and search for `useEffect`. For each one ask: "Why does this code run?"

## Recap

- If you can calculate it, do not store it, and do not use an effect.
- Code that answers a click belongs in the click handler.
- To reset a component, change its `key`.
- Effects are for the world outside React.
