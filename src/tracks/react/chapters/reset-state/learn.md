# Keeping and resetting state

React keeps the state of a component from one render to the next. But how does it know that this is still **the same** component? The answer is short, and it explains two opposite problems: state that disappears, and state that stays when it should go.

## The concept

Think of the lockers at a swimming pool. Locker 12 keeps what is inside, no matter who stands in front of it. If you leave and somebody else gets locker 12, they find your towel.

React keeps state in such lockers. A locker belongs to a **place on the page**, not to a person, an order or a dish. If the same kind of component is at the same place after a render, it opens the same locker, and the old state is still in it.

When you want a new locker, you write a name on it. In React, this name is the `key`.

## What you will learn

- What "the same component" means for React
- Why state sometimes survives, although you show somebody else
- How to throw away all state of a component with one word
- Which changes of your JSX throw away state by accident

## In plain JavaScript

```js run
const root = document.getElementById('root')
root.innerHTML = '<button>Asha</button> <button>Farhan</button><h2>Asha</h2><textarea placeholder="Your message"></textarea>'
const [asha, farhan, name, message] = root.children

function show(customer) {
  name.textContent = customer
  // message.value = ''   ← easily forgotten
}

asha.onclick = () => show('Asha')
farhan.onclick = () => show('Farhan')
```

Write something to Asha, then click "Farhan". The message is still there, because it is the same text field. That is cheap, and nothing gets lost by accident. But you have to remember everything that must be cleared, at every place where somebody else can appear.

## How React solves it

After every render, React goes through the page place by place and compares: **what was here, and what is here now?**

| At this place there was | Now there is | The state |
| --- | --- | --- |
| `<Message />` | `<Message />` | stays |
| `<Message />` | `<Payment />` | is thrown away |
| `<Message key="asha" />` | `<Message key="farhan" />` | is thrown away |

So a component is "the same" if it has the same place, the same type and the same key. Its props do not matter. Different props are a normal update.

## Same place, same state

Press the plus a few times, and then tick "Spicy".

```tsx run
import { useState } from 'react'

function Amount({ dish }: { dish: string }) {
  const [amount, setAmount] = useState(1)
  return (
    <p className="card">
      {amount} × {dish} <button onClick={() => setAmount(amount + 1)}>+</button>
    </p>
  )
}

export default function App() {
  const [spicy, setSpicy] = useState(false)
  return (
    <>
      <label>
        <input type="checkbox" checked={spicy} onChange={() => setSpicy(!spicy)} /> Spicy
      </label>
      {spicy ? <Amount dish="Spicy rajma" /> : <Amount dish="Rajma" />}
    </>
  )
}
```

The name changes, and the number stays. In your code there are two `Amount`, but React does not see your condition. It sees only the result, and that is: at this place there was an `Amount`, and there still is.

Here this is what you want. The person has only changed their mind about the spices.

## A new name, a new state

Now the same thing with people instead of spices. The picture shows what React does when you switch from Asha to Farhan.

[picture]

Give the component a `key` that says **who it is about**:

```tsx run
import { useState } from 'react'

function Message({ to }: { to: string }) {
  const [text, setText] = useState('')
  return (
    <label>
      To {to}
      <input value={text} onChange={(e) => setText(e.target.value)} />
    </label>
  )
}

export default function App() {
  const [customer, setCustomer] = useState('Asha')
  return (
    <>
      <button onClick={() => setCustomer('Asha')}>Asha</button>{' '}
      <button onClick={() => setCustomer('Farhan')}>Farhan</button>
      <Message key={customer} to={customer} />
    </>
  )
}
```

Write something and switch. The field is empty. For React, this is now another component: the old one is unmounted, with everything in it, and a new one is mounted. Delete the `key`, and the text stays again.

You know `key` from lists. It means the same there: "this is Asha's row, wherever it is now". A key is a name among siblings, so it does not have to be unique on the whole page.

## Why not clear it by hand?

Many people write an effect: when the customer changes, set the text to `''`. It has three weaknesses:

- React first shows Farhan **with** the text for Asha, and corrects it a moment later.
- You have to list every state. The next one that somebody adds will be forgotten.
- It cannot reach the state of components further inside.

The key throws everything away at once, and says why: another customer, another form.

## State that you lose by accident

It also works the other way round. If the **type** at a place changes, everything below it is thrown away.

```tsx
{offer
  ? <section><Menu /></section>
  : <div><Menu /></div>}
```

When the offer appears, the `div` becomes a `section`. For React this is a different thing, so it builds everything inside again, and `Menu` forgets what was typed into its search. Keep the frame the same, and put only what is new into the condition:

```tsx
<div>
  {offer && <Offer />}
  <Menu />
</div>
```

Here the state of `Menu` is safe. An empty `{offer && …}` still holds its place, so `Menu` does not move when the offer comes.

## When it goes wrong

- **The form shows the text for somebody else.** Same place, same type, so React keeps the state. Add a `key` with the id of the person.
- **A field loses the focus after every letter.** The component is defined inside another one, or its key changes at every render, such as `key={Math.random()}`. Both mean: always a new component.
- **Everything below a banner starts again when it appears.** The banner came with a new element around the rest. Keep the element, and make only the banner conditional.
- **"`key` is not a prop."** A component cannot read its own key. If it needs the id, pass it a second time: `<Message key={id} id={id} />`.
- **The page is slow since we use a key.** A new key builds all elements again. Put it on the smallest part that has to start fresh, not on the whole page.

## Words to know

- **Place**: the position of a component in the tree, counted from its parent.
- **Identity**: what makes two components "the same" for React: place, type and key.
- **Key**: a name that you give. A new key means a new component.
- **Remount**: unmounting and mounting again, with fresh state.

## Try it yourself

1. In the example with the spices, let the amount begin at 1 again when somebody ticks "Spicy". You only need to add two words.
2. In the example with the message, put the key on a `<div>` around `Message` instead. Does it still work? Why?
3. Write a button "Start again" that resets a form with five fields, without calling five setters. Tip: a key can be a number.

## Recap

- State belongs to a place on the page, not to a person or a dish.
- Same place, same type, same key: React keeps the state. Otherwise it throws it away, with everything inside.
- A `key` is for more than lists. It says whom a component is about.
- Keep the frame around a component stable, and it keeps its state.
