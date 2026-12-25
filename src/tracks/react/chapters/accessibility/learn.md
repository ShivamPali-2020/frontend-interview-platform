# Accessibility

Some people use a keyboard, a screen reader or a strong zoom. Some have a broken arm this month, or stand in bright sunlight. **Accessible** pages work for all of them. Most of it is free if you use HTML as it was meant.

## The concept

The word to remember is **meaning**. A sighted person sees from the shape and the colour that something is a button. A screen reader cannot see. It reads from the HTML what something **is**, what it is **called**, and what **state** it is in.

So ask of every part of your page: is the meaning in the code, or only in the picture?

## What you will learn

- Why the right HTML element does most of the work
- How to give every control a name
- How to manage the focus
- How to tell people about changes that they cannot see
- How to check a page in five minutes

## In plain JavaScript

The browser can do a lot, if you let it.

```js run
const root = document.getElementById('root')
root.innerHTML = `
  <button>Cancel the order</button>
  <dialog aria-labelledby="question">
    <h3 id="question">Really cancel?</h3>
    <p>The cook has already started.</p>
    <form method="dialog"><button>Keep it</button> <button class="quiet">Cancel it</button></form>
  </dialog>`
root.querySelector('button').onclick = () => root.querySelector('dialog').showModal()
```

Open it with Enter, and do not touch the mouse. Tab does not reach the page behind it, Escape closes it, and the focus returns to the button. You wrote none of that. Whoever builds a dialog from `<div>` elements has to write all of it, and usually forgets half. Chapter [[portals]] shows more helpers of this kind.

## How React solves it

React neither adds nor removes accessibility. It creates ordinary HTML, and everything you know about HTML is still true. It does help in one way. You solve a problem **once**, in a component such as `Dialog` or `Field`, and it is solved everywhere.

But there is also a new problem. When you follow a link on an ordinary website, the browser loads a new page, and a screen reader announces it. In a single-page app only some elements change. The focus stays on a link that may no longer exist, and nobody says that there is a new page. So after a change of page, set the title of the document and move the focus to the main heading. Some frameworks announce the new page for you, such as Next.js.

## A real button gives you five things

```tsx run
import { useState } from 'react'

export default function App() {
  const [log, setLog] = useState('nothing yet')
  return (
    <>
      <div className="card" onClick={() => setLog('the div')}>Order (a div)</div>
      <p><button onClick={() => setLog('the button')}>Order (a button)</button></p>
      <p role="status">Pressed: {log}</p>
    </>
  )
}
```

Do not touch the mouse. Click once into the preview, then use Tab, Enter and the space bar. You cannot reach the first one at all.

A `<button>` brings: focus with Tab, Enter, space, the role "button" for screen readers, and `disabled`. For a `<div>` you would have to build all of it, and you would forget something. A door handle that looks like a painting may be beautiful, but guests stay outside.

- Something **happens** on this page: `<button>`.
- You **go** somewhere: `<a href>`.
- Structure: `<nav>`, `<main>`, `<h1>` to `<h3>` in order, `<ul>`.

## Everything needs a name

A screen reader announces the role and the **name**: "Order, button". The name comes from the text inside. An icon has none, so you give it one with `aria-label`.

```tsx run
import { useId, useState } from 'react'

export default function App() {
  const id = useId()
  const [count, setCount] = useState(1)
  return (
    <>
      <label htmlFor={id}>Phone number</label>
      <input id={id} type="tel" aria-describedby={`${id}-hint`} />
      <p id={`${id}-hint`} className="muted">Only the rider sees it.</p>

      <div className="row" role="group" aria-label="Number of lunches">
        <button aria-label="One less" onClick={() => setCount(count - 1)}>−</button>
        <output>{count}</output>
        <button aria-label="One more" onClick={() => setCount(count + 1)}>+</button>
      </div>
    </>
  )
}
```

- `<label htmlFor>` names a field. Click on the text and the cursor jumps into it.
- `aria-describedby` adds a hint or an error.
- `useId` creates ids that do not clash when the component is used twice.
- If five buttons are called "Order", add what they order. In a list of buttons nobody can tell them apart.

## The first rule of ARIA: do not use it

If HTML has an element for it, take that. ARIA only **says** something, it **does** nothing. `role="button"` on a `<div>` promises a button, but Enter still does not work. That is worse than no promise.

ARIA is good for what HTML cannot say: `aria-expanded`, `aria-pressed`, `aria-current="page"`, `aria-invalid`.

## Focus is the cursor of the keyboard

- It must be **visible**. Never remove the outline without a replacement. `:focus-visible` shows it only to those who need it.
- It must follow a **sensible order**, the order of the page. Avoid a positive `tabIndex`.
- It must not get **lost**. When a dialog opens, focus moves into it. When it closes, back to the button that opened it. The native `<dialog>` with `showModal()` does this for you.
- When you remove an element that has the focus, decide where it goes.

## Tell people about changes

A person who does not see the page does not notice that "Added to the cart" appeared in a corner. A **live region** is read aloud when its content changes: `role="status"` politely, `role="alert"` at once.

The element should already be on the page when the text changes. Do not add it together with the text.

The picture shows a dish card with a heart and an order button, in four versions.

[picture]

## Check it in five minutes

- Put the mouse away and use the page with Tab, Enter, Escape and the arrow keys.
- Zoom to 200 percent.
- Run axe or Lighthouse. They find perhaps a third of the problems.
- Switch on VoiceOver with Cmd and F5, and listen to your page once.
- Check contrast, and never give information by colour alone.

## When it goes wrong

- **The screen reader only says "button".** It is an icon without a name. Add an `aria-label`.
- **After deleting a row, the focus is at the top of the page.** The focused button was removed. Move the focus to the next row, or to the heading.
- **A message is not read aloud.** The live region appeared together with its text. Keep the region on the page, and change only the text.
- **A click on the label does not select the field.** In JSX the attribute is called `htmlFor`, not `for`, and it must match the `id`.

## Words to know

- **Semantic HTML**: elements that say what they are, such as `nav` and `button`.
- **Role**: what something is, for example "button" or "dialog".
- **Accessible name**: what it is called.
- **ARIA**: attributes for meaning that HTML cannot express.
- **Focus management**: deciding where the keyboard cursor goes.
- **WCAG**: the international guidelines. Level AA is the usual goal, and in many countries it is required by law.

## Try it yourself

1. Use this chapter with the keyboard only: run an example, change it, and come back to the text. What is annoying?
2. In the second React example, disable "One less" at 1. What happens to the focus when the button that you have just pressed becomes disabled?
3. Build a list with a button "Remove" in each row, and decide where the focus goes after removing.

## Recap

- The right HTML element does most of the work.
- Every control has a role and a name.
- Keep the focus visible and where it belongs.
- Announce changes in a live region that is already there.
