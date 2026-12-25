# How React works inside

You can write good React for years without looking inside. But some bugs only make sense when you know what happens between your JSX and the page, and interviews for senior roles like to go there. It is less than you think: **describe, compare, change**.

## The concept

Think of a building site with an architect. The architect never touches a brick. When something should be different, they draw the whole house again. At the site office, somebody lays the new drawing on top of the old one, marks what has changed, and sends the builders only there: one door, two windows.

- Your components are the **architect**. They draw everything, every time.
- React is the **site office**. It keeps the last drawing and compares.
- The **builders** change the real page. They are slow and expensive, so they get as little to do as possible.

## What you will learn

- What JSX really is
- Which two simple rules React uses to compare
- Where your state lives, and why Hooks need a fixed order
- Why React can interrupt its own work, and what this is good for

## In plain JavaScript

The idea fits into a few lines. This one can only do a flat list, but it has everything: a description, notes from the last time, and a comparison.

```js run
const root = document.getElementById('root')
root.innerHTML = '<button>Rice costs 10 rupees more</button><h2>Prices</h2><ul></ul><p class="muted"></p>'
const [button, , list, text] = root.children

let prices = { Rajma: 120, Rice: 40, Raita: 30 }
let notes = []      // how the page looked last time

function draw() {
  const lines = Object.entries(prices).map(([dish, price]) => `${dish}: ₹${price}`)
  let changes = 0
  lines.forEach((line, i) => {
    if (line === notes[i]) return                       // the same: leave it alone
    if (i in notes) list.children[i].textContent = line // different: change it
    else list.insertAdjacentHTML('beforeend', `<li>${line}</li>`)
    changes = changes + 1
  })
  notes = lines
  text.textContent = `${changes} of ${lines.length} lines were changed on the page.`
}

button.onclick = () => {
  prices = { ...prices, Rice: prices.Rice + 10 }
  draw()
}
draw()
```

`draw` describes all prices every time, although only one has changed. That is cheap, because texts and objects are cheap. Only the page is expensive, and it is touched once.

Now imagine this for a whole tree of elements, with attributes, events and state. That is the work that React does for you.

## How React solves it

Every update goes through the same steps:

1. **Render.** React calls your components and gets a new description.
2. **Compare.** It lays the new description next to its notes. This is called **reconciliation**.
3. **Commit.** It changes the page, in one go, only where something is different.
4. **Effects** run.

During the first two steps, nobody sees anything. The page is only touched in the third.

[picture]

## JSX is a description

`<h3>Rajma</h3>` does not create anything on the page. It creates a small object that says what you would like to have. React calls it an **element**.

```tsx run
export default function App() {
  const wish = <h3 title="spicy">Rajma chawal</h3>
  console.log('type:', wish.type)
  console.log('props:', wish.props)
  return wish
}
```

A type and props, that is almost all. You can store elements in variables, put them into lists and pass them on, because they are only objects. For `<Dish />`, the type is not a text but your function. React calls it to find out what it stands for.

## Two rules for comparing

Finding the smallest difference between two trees is a hard problem. For 1,000 elements it would take about a billion steps. React takes a short cut with two rules, and they are right nearly every time:

1. **Another type means another thing.** Where there was a `div` and now there is a `section`, React does not look any further. It throws the old one away, with everything inside, and builds the new one.
2. **In a list, the key says who is who.** Without keys, React compares by position.

Everything else follows. Same type: keep the element, change only the attributes that are different, and go on with the children. In this example, a `MutationObserver` writes down what React really does to the page:

```tsx run
import { useEffect, useRef, useState } from 'react'

export default function App() {
  const [price, setPrice] = useState(120)
  const [offer, setOffer] = useState(false)
  const place = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new MutationObserver((changes) => {
      for (const change of changes) {
        if (change.type === 'characterData') console.log('new text:', change.target.textContent)
        change.removedNodes.forEach((node) => console.log('removed:', node.nodeName, 'and everything in it'))
        change.addedNodes.forEach((node) => console.log('built:', node.nodeName, 'and everything in it'))
      }
    })
    observer.observe(place.current!, { subtree: true, childList: true, characterData: true })
    return () => observer.disconnect()
  }, [])

  const dish = <><h3>Rajma chawal</h3><p>Rice, beans and patience.</p><b>₹{price}</b></>
  return (
    <>
      <div ref={place}>{offer ? <section>{dish}</section> : <div>{dish}</div>}</div>
      <div className="row">
        <button onClick={() => setPrice(price + 10)}>10 rupees more</button>
        <button className="quiet" onClick={() => setOffer(!offer)}>Other frame</button>
      </div>
    </>
  )
}
```

A new price changes a single piece of text. Another frame rebuilds everything, although the three lines inside are the same.

## The notes are called fibers

For every component and every element on the page, React keeps a small object, a **fiber**. It remembers the type, the props, the parent, the first child, the next neighbour, and what has to be done. All fibers together are the notes of React.

Your **state** lives there, too. It cannot live in your function, because the function ends after every render. When React calls it again, it hands the state over from the fiber.

How does React know which state belongs to which `useState`? It does not know your variable names. It only counts: first Hook, second Hook, third Hook.

| | First render | Next render, with a Hook in an `if` |
| --- | --- | --- |
| 1. | `useState('Asha')` | `useState('Asha')` |
| 2. | `useState(3)` | the Hook from the `if` gets the 3 |
| 3. | | `useState(3)` finds nothing |

That is the only reason why Hooks must not stand in conditions, in loops, or after an early `return`. React notices it and stops: "Rendered more hooks than during the previous render."

## React trusts its notes

There is one thing that surprises even experienced people. React compares the new description with its **notes**, and never with the page itself. Reading the page would be slow, and normally it is not necessary, because nobody but React changes it.

But if somebody else does, the notes are wrong. React changes elements that are not there any more, or it sees no reason to repair what somebody has broken. So there is a simple agreement: what React has built belongs to React. If another library should draw something, give it an empty element of its own, and stay out of it.

## Working in pieces

React does not change its notes while it works. It makes a second set next to them, the **work in progress**, and swaps the two when everything is finished. This has a great advantage: before the swap, React may stop, do something more important, and go on later. Or throw the unfinished set away.

Clicks and letters are urgent, and React renders them in one go. A **transition** is not urgent. React renders it in small pieces, and between two pieces the browser can react to people. This is called **concurrent rendering**, and chapter [[transitions]] uses it.

It is also why rendering must be pure. A render that may be repeated or thrown away must not leave traces.

## When it goes wrong

- **"Rendered more hooks than during the previous render."** A Hook stands in a condition, or behind a `return`. Move it to the top, or make a small component for it.
- **"Failed to execute 'removeChild' on 'Node'."** Somebody else has changed what React had built: a plugin, an extension, an old script.
- **Everything below a place starts again.** The type at this place is different in every render, or it changes with a condition.
- **I have changed the page by hand, and React does not repair it.** Its notes have not changed, so it sees nothing to do.
- **"The virtual DOM is faster than the DOM."** It is not. It is extra work. It is fast enough, and it lets you write as if you drew everything new.

## Words to know

- **Element**: an object that describes what should be on the page.
- **Reconciliation**: comparing the new description with the last one.
- **Fiber**: the notes of React about one component or element. The state lives here.
- **Commit**: the moment in which React changes the page.
- **Virtual DOM**: an older name for the tree of descriptions.

## Try it yourself

1. In the example with the observer, put the price into its own component. Does React change more, less, or the same on the page?
2. In the same example, add an attribute to the frame that changes with the price, such as `title`. Let the observer report `attributes`, too.
3. Build your own small React. The problem [[mini-react]] guides you.

## Recap

- Your components describe, React compares, and only the differences reach the page.
- Another type means a new start. Keys say who is who in a list.
- State lives in the notes of React, in the order of your Hooks.
- React trusts its notes. Nobody else may change what it has built.
