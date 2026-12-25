# Controlled and uncontrolled components

You build a component for others: a date picker, a rating, a stepper. Who should hold its value, the component or the page that uses it? Good libraries let the user choose. This chapter shows how.

## The concept

Every value has an owner. If you write a component for others, you have to decide who owns its value: **your component**, or **the page that uses it**. This question is easy to overlook and hard to change later, because everybody who uses the component depends on the answer.

## What you will learn

- What controlled and uncontrolled mean for your own components
- How to choose between the two
- How to support both in one component
- Why copying a prop into state causes bugs

## In plain JavaScript

```js run
const root = document.getElementById('root')
root.innerHTML = '<input value="Pune"> <button>Ask the field</button><p></p>'
const input = root.querySelector('input')

root.querySelector('button').onclick = () => {
  root.querySelector('p').textContent =
    `In the HTML: ${input.getAttribute('value')}. In the field: ${input.value}.`
}
```

Change the text and press the button. The HTML still says "Pune". The attribute is only the **starting value**. From then on the field owns its text, and you can only ask for it or overwrite it.

So the elements of the browser are uncontrolled by nature. With the usual `input` event you hear about a change **after** it has happened. You cannot simply say: "This field always shows exactly my variable."

## How React solves it

For its inputs, React turns this around. After each event it compares the field with the `value` prop. If they differ, it writes the prop back. The prop always wins.

For your own components there is no such mechanism. There is a **convention** that everyone in the React world knows:

| Prop | Meaning |
| --- | --- |
| `defaultValue` | the starting value. Your component owns the rest |
| `value` | the truth. The page owns it |
| `onChange` | "Somebody wants to change it to this" |

If you keep to these names, others can use your component without reading its documentation.

## Two contracts

**Uncontrolled:** the component holds its own state. The page only gives a starting value. Like a car with a driver: you say where to begin, and the driver does the rest.

**Controlled:** the page holds the state and passes `value` and `onChange`. Like a car that you drive yourself. More work, full control.

You already know both from inputs: `defaultValue` and `value`.

```tsx run
import { useState } from 'react'

export default function App() {
  const [city, setCity] = useState('Pune')
  return (
    <>
      <label>Uncontrolled <input defaultValue="Pune" /></label>
      <label>Controlled <input value={city} onChange={(e) => setCity(e.target.value.toUpperCase())} /></label>
      <button onClick={() => setCity('MUMBAI')}>Set to Mumbai</button>
      <p>The page knows the second value: {city}</p>
    </>
  )
}
```

The button can only change the second field. And only the second one can turn everything into capital letters while you type, because the page sees every change first.

## Which one does the page need?

Controlled, if the page wants to

- show the value somewhere else,
- change it from outside, for example with "Reset",
- check or correct every change,
- keep two components in step.

Otherwise uncontrolled is enough, and it saves everyone a state.

## The contract of a controlled component

- `value` is the truth. The component shows it, even if that means that nothing moves.
- `onChange(next)` is a **request**: "I would like to be `next`." The page may refuse.
- The component keeps no copy of the value. A copy would go its own way sooner or later.

The picture shows a stepper with plus and minus, first with its own number and then controlled.

[picture]

## Supporting both

The component always has an internal state, but it only uses it when no `value` was passed.

```tsx run
import { useState } from 'react'

type RatingProps = { value?: number; defaultValue?: number; onChange?: (value: number) => void }

function Rating({ value, defaultValue = 0, onChange }: RatingProps) {
  const [inner, setInner] = useState(defaultValue)
  const controlled = value !== undefined
  const shown = controlled ? value : inner

  function choose(next: number) {
    if (!controlled) setInner(next)
    onChange?.(next) // report it in both cases
  }

  return (
    <div className="row" role="group" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} className="quiet" aria-label={`${n} stars`} aria-pressed={n === shown} onClick={() => choose(n)}>{n <= shown ? '★' : '☆'}</button>
      ))}
    </div>
  )
}

export default function App() {
  const [stars, setStars] = useState(3)
  return (
    <>
      <h3>Alone</h3>
      <Rating defaultValue={2} />
      <h3>The page decides</h3>
      <Rating value={stars} onChange={setStars} />
      <p>{stars} stars <button className="quiet" onClick={() => setStars(5)}>Make it 5</button></p>
    </>
  )
}
```

Three lines carry the whole pattern: `controlled`, `shown` and the `if` in `choose`. If you need it often, move it into a hook, `useControllable`.

## The mistake that everyone makes once

"I will copy `value` into my state and update it in an effect." Then there are two truths. The page sets 5, the component shows 3 for a moment, and if the page refuses a change, the copy does not notice. Decide for each render who is in charge, as above, and copy nothing.

Also do not switch in the middle. A component should be controlled or uncontrolled for its whole life. React warns about this for inputs, and your component can too.

## When it goes wrong

- **Clicks do nothing.** The page passes `value`, but its `onChange` does not update it.
- **A new `defaultValue` has no effect.** It is read only once. If you want a fresh start, change the `key`.
- **"Changing an uncontrolled input to be controlled."** The value was `undefined` for a moment, for example while loading. Use `null` for "empty", because `undefined` means "not controlled".
- **The component and the page show different numbers.** You copied the prop into a state. Decide in each render who is in charge, and copy nothing.

## Words to know

- **Controlled**: the parent owns the value.
- **Uncontrolled**: the component owns it.
- **Default value**: the starting value of an uncontrolled component.
- **Convention**: a habit that everyone follows, although nothing enforces it.

## Try it yourself

1. Let the page refuse a single star: ignore the value 1 in `onChange`. Does the component still show the truth?
2. Take the logic out of `Rating` into a hook, `useControllable({ value, defaultValue, onChange })`.
3. Let a second click on the same star remove the rating. Which value means "no rating"?

## Recap

- Uncontrolled: starting value, own state. Controlled: `value` and `onChange`.
- `onChange` is a request, `value` is the answer.
- To support both, choose the source in each render and never copy.
- Report changes in both cases.
