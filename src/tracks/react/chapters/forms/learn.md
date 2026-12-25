# Forms: controlled and uncontrolled inputs

A form is where your app listens. React offers two ways to do it: keep every letter in state, or let the browser hold the text until you need it. Both are good. You should know when to use which.

## The concept

An input is special. Unlike a heading or an image, it has a **memory of its own**: the browser remembers what was typed. So there are two possible owners of the text, the browser and React. Which of them is in charge? That is the main decision in every form, and the two answers have names: **uncontrolled** (the browser) and **controlled** (React).

## What you will learn

- The difference between controlled and uncontrolled fields
- What the browser can already do for you
- How to show errors at the right moment
- How to make errors reachable for everybody

## In plain JavaScript

Forms are a place where the browser is strong. This one needs hardly any code.

```js run
const root = document.getElementById('root')
root.innerHTML = `
  <form>
    <label>Email <input name="email" type="email" required></label>
    <label>Lunches <input name="count" type="number" min="1" max="9" value="1"></label>
    <button>Order</button>
  </form>
  <p></p>`

root.querySelector('form').addEventListener('submit', (event) => {
  event.preventDefault() // otherwise the browser loads a new page
  const values = Object.fromEntries(new FormData(event.currentTarget))
  root.querySelector('p').textContent = JSON.stringify(values)
})
```

Try to send it empty, or with ten lunches. The browser checks the fields and explains the problem in the language of the user. For a small form this is enough, in React too.

It becomes hard when fields **depend on each other**. The city decides which areas you can choose, a coupon changes the total, the button shows the price. Then each field must repair others by hand, as in chapter [[events]].

## How React solves it

With `value={text}` React becomes the owner, and each letter travels in a circle:

1. You press a key, and React calls your `onChange`.
2. You call `setText` with the new text.
3. React renders, and everything that depends on the text is calculated again.
4. React makes sure that the input shows exactly `value`.

If you leave out step 2, the letter does not appear. That is not a bug. It means that your code has the last word. You can shorten, format or refuse what is typed.

One difference to know: React's `onChange` runs at **every letter**. The browser's own `change` event waits until you leave the field. What React calls `onChange` is called `input` in plain JavaScript.

## Think in states, not in commands

Without React you would write commands: "disable this button, show that text". It is like sitting next to a taxi driver and calling every turn. In React you name the destination, and React finds the way.

So before you write code, list the **states** that a person can see: empty, typing, sending, success, error. Then describe the screen for each one.

## Controlled: React holds the text

You give the input a `value` and update it in `onChange`. State and screen are always the same.

```tsx run
import { useState } from 'react'

export default function App() {
  const [note, setNote] = useState('')
  const left = 40 - note.length
  return (
    <>
      <label>
        Note for the cook
        <input value={note} onChange={(e) => setNote(e.target.value)} />
      </label>
      <p className={left < 0 ? 'error' : 'muted'}>{left} letters left</p>
      <button disabled={left < 0 || note.trim() === ''}>Send</button>
    </>
  )
}
```

- Use it when something reacts **while** you type: a counter, a live search, a formatted number.
- Never forget `onChange`. An input with only a `value` cannot be edited.
- Start with `''`, not `undefined`. Otherwise React warns that the input changes from uncontrolled to controlled.
- A checkbox uses `checked` and `e.target.checked`.

## Uncontrolled: the browser holds the text

If you need the values only at the end, read them once, when the form is submitted. `FormData` collects every field that has a `name`.

```tsx run
import { useState, type SubmitEvent } from 'react'

export default function App() {
  const [message, setMessage] = useState('')

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault() // the browser would reload the page
    const data = new FormData(event.currentTarget)
    setMessage(`${data.get('box')} box to ${data.get('street')}`)
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>Street<input name="street" defaultValue="4 Lake Road" required /></label>
      <label>
        Size
        <select name="box" defaultValue="Small">
          <option>Small</option>
          <option>Large</option>
        </select>
      </label>
      <button>Save</button>
      <p role="status">{message}</p>
    </form>
  )
}
```

Use `defaultValue` for the starting text. Always put the fields into a `<form>` and handle `onSubmit`. Then the Enter key works, and the browser checks `required` and `type` before your code runs.

React can also run the whole submit for you, with the waiting and the errors. This is chapter [[actions]]. For very large forms many teams use the library **React Hook Form**. It keeps the fields uncontrolled, so that one letter does not render the whole form.

## Errors at the right moment

A form that turns red at the first letter feels like a teacher who interrupts. A form that stays silent until the end wastes time. A good middle way:

- Calculate the errors from the values on each render. They are derived data.
- **Show** an error only after the person has left the field, or has tried to submit.
- Once it is shown, update it while they type, so that they see it disappear.

So the errors are not state. What you store is which fields were `touched`.

[picture]

## Errors that everybody can perceive

Red text alone does not reach a person who uses a screen reader. Connect the message to the field:

```tsx
<label htmlFor="phone">Phone</label>
<input id="phone" aria-invalid={Boolean(error)} aria-describedby={error ? 'phone-error' : undefined} />
{error && <p id="phone-error" className="error">{error}</p>}
```

- `label` gives the field a name. A placeholder is not a label, because it disappears.
- `aria-invalid` says that something is wrong, `aria-describedby` says what.
- After a failed submit, move the focus to the first wrong field.

And remember: checks in the browser are for comfort. The server must check everything again.

## When it goes wrong

- **You cannot type into the field.** It has a `value` but no `onChange`.
- **"A component is changing an uncontrolled input to be controlled."** The value was `undefined` at first. Start with `''`.
- **The cursor jumps to the end while typing.** You set the state later, for example after an `await`. Set it directly in `onChange`.
- **Pressing Enter does nothing.** There is no `<form>` around the fields, only a button with `onClick`.
- **Numbers behave like text.** `event.target.value` is always a string. Convert it before you calculate.

## Words to know

- **Controlled input**: React holds the text, through `value` and `onChange`.
- **Uncontrolled input**: the browser holds it, and you read it when you need it.
- **FormData**: an object with all named fields of a form.
- **Touched**: the person has already visited this field.
- **Schema**: a description of valid data, for example with Zod. The same one can check the form and the server.

## Try it yourself

1. In the first React example, make it impossible to type more than 40 letters. Refuse the letter instead of showing an error.
2. Build a field for a phone number that accepts only digits.
3. In the second example, add a checkbox "No onions". What does `FormData` give you if it is not ticked?

## Recap

- Describe the screen for each state. React does the switching.
- Controlled: `value` and `onChange`, for live reactions.
- Uncontrolled: `defaultValue` and `FormData`, for values at the end.
- Show errors after the person had a chance, and connect them to the field.
