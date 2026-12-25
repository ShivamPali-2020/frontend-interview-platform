# Lifting state up: one owner for shared data

Sooner or later two components need the same information. State is private, so neither can look into the other. The answer is called **lifting state up**, and you will do it more often than almost anything else in React.

## The concept

Every state has an **owner**: the component that calls `useState`. Only the owner can change it. Others receive the value as a prop, or ask the owner for a change.

If two components need the same information and each has its own `useState`, there are two separate memories. No trick keeps them equal for long. Two flatmates who each keep a shopping list will buy milk twice. They need **one** list on the fridge. Moving the state to a place that both can reach is called **lifting state up**.

## What you will learn

- How to find the right owner for a state
- How siblings stay in step without knowing each other
- How a child reports to its parent
- What goes wrong when state sits too high

## In plain JavaScript

Without a common owner, the parts of a page send messages to each other.

```js run
const root = document.getElementById('root')
root.innerHTML = `
  <section class="card">Size: <button id="small">Small</button> <button id="large">Large</button></section>
  <section class="card" id="price">Price: ₹120</section>
  <button id="more" class="quiet">Show the delivery time</button>`
const find = (id) => document.getElementById(id)

// Whoever changes the size sends a message to everyone.
const send = (size) => root.dispatchEvent(new CustomEvent('size', { detail: size }))
find('small').onclick = () => send('Small')
find('large').onclick = () => send('Large')
root.addEventListener('size', (e) => {
  find('price').textContent = `Price: ₹${e.detail === 'Large' ? 190 : 120}`
})

// This part arrives later. Which size is selected now?
find('more').onclick = () => {
  const box = document.createElement('section')
  box.className = 'card'
  box.textContent = 'Delivery: I have not heard of any size yet'
  root.append(box)
  root.addEventListener('size', (e) => {
    box.textContent = `Delivery: ${e.detail === 'Large' ? 40 : 30} minutes`
  })
}
```

Choose "Large", and then press "Show the delivery time". The new part does not know the size, because the message was sent before it was listening. And who sends `size`, and who listens to it? In a large project you would have to search through all files.

## How React solves it

There are no messages. The value has one owner, and the connection is visible in the code: `<Price size={size} />`. When the owner changes its state, React renders everything below it, so all parts get the same value at the same moment. A part that appears later is not too late. It receives the current value like all the others.

[picture]

## Move the state to the closest common parent

Three steps:

- **Remove** the state from the children.
- **Put** it in the closest parent that contains both.
- **Pass** the value down as a prop, and pass a function down to change it.

```tsx run
import { useState, type ReactNode } from 'react'

type PanelProps = { title: string; open: boolean; onOpen: () => void; children: ReactNode }

function Panel({ title, open, onOpen, children }: PanelProps) {
  return (
    <section className="card">
      <h3>{title}</h3>
      {open ? <p>{children}</p> : <button className="quiet" onClick={onOpen}>Show</button>}
    </section>
  )
}

export default function App() {
  const [active, setActive] = useState('lunch')
  return (
    <div className="split">
      <Panel title="Lunch" open={active === 'lunch'} onOpen={() => setActive('lunch')}>
        Served from 12:00 to 14:30.
      </Panel>
      <Panel title="Dinner" open={active === 'dinner'} onOpen={() => setActive('dinner')}>
        Served from 19:00 to 22:00.
      </Panel>
    </div>
  )
}
```

Only one panel can be open now. Notice that nobody has to close the other one. There is a single `active`, and "closed" follows from it.

## Data goes down, events go up

This is the traffic rule of React.

- The parent gives **data** down through props.
- The child reports **what happened** up, by calling a function from its props.

The child does not decide what the event means. `Panel` says "someone wants to open me". The parent decides that the other one closes. That is why `Panel` can be used in other places.

## Controlled and uncontrolled

A component is **controlled** when its parent decides through props, like `Panel` with `open`. It is **uncontrolled** when it keeps its own state.

Controlled components can work together. Uncontrolled ones need less setup. Neither is better. Ask: does anybody else need to know? Chapter [[controlled]] builds a component that can be both.

## How high should you lift?

As high as necessary, and not higher. When state is far above its users, two things get worse: many components pass props along that they do not use, and more of the page renders on each change.

If only one component still needs the state, move it back down. That is just as normal.

## When it goes wrong

- **The parent has the right value, and the child shows the old one.** The child still has its own `useState`. Remove it and use the prop.
- **The child calls `onChange`, but nothing moves.** The parent does not set any state in that function, or it always passes the same fixed value.
- **The value is gone after switching to another tab.** The owner disappeared together with the tab, and its state too. The owner must be a component that stays.
- **Typing feels slow.** The state is too high, and each letter renders half of the page. Move it down again.

## Words to know

- **Owner**: the component that holds a state.
- **Lifting state up**: moving state to the closest common parent.
- **Colocation**: keeping state as close as possible to where it is used.
- **Controlled component**: its important value comes from the parent.
- **Uncontrolled component**: it keeps its own state.

## Try it yourself

1. Add a button "Hide" to an open panel. After a click, no panel is open. Which value of `active` means that?
2. Add a third panel, "Breakfast". How many lines about opening and closing did you have to change?
3. Solve the question from chapter [[events]]: show the number of liked dishes above the hearts.

## Recap

- One fact has one owner.
- The owner is the closest common parent of everyone who needs it.
- Data goes down through props, events go up through functions.
- The child reports, the parent decides.
