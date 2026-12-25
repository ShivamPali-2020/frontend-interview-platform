# Actions: sending, waiting and errors in one place

Sending something to a server always needs the same parts: a waiting state, errors, no double clicks, the right order. You can build it with four states. React 19 has tools that do it for you, around one idea: the **action**.

## The concept

An **action** is an async function that you hand over to React. React knows when it starts and when it ends, so it can take care of everything around it. It is like a parcel service with tracking. You hand over the parcel, and they tell you where it is.

That matters, because the work itself is one line, and the care around it is always the same: show that it is running, prevent double clicks, handle errors, and keep what was typed.

## What you will learn

- What an action is, and what React does with it
- How to get the result, the error and the waiting state from one Hook
- How to show a result before the server has confirmed it
- Why a disabled button is not enough for payments

## In plain JavaScript

```js run
const root = document.getElementById('root')
root.innerHTML = '<button>Send the review</button><p></p>'
const [button, message] = root.children

const save = async () => {
  await new Promise((done) => setTimeout(done, 1000))
  if (Math.random() < 0.5) throw new Error('No network')
}

button.onclick = async () => {
  button.disabled = true
  button.textContent = 'Sending…'
  message.textContent = ''
  try {
    await save()
    message.textContent = 'Thank you!'
  } catch (error) {
    message.textContent = `${error.message}. Please try again.`
  } finally {
    button.disabled = false // forget this, and the button stays grey for ever
    button.textContent = 'Send the review'
  }
}
```

That is one line of work and ten lines of care. Every form in the app repeats them, and each one forgets something different.

## How React solves it

React runs your function inside a **transition** (chapter [[transitions]]) and watches its promise. The waiting state is on from the start until the end, also when something fails. So nobody can forget to switch it off. In the meantime the page stays usable.

| You want | Use |
| --- | --- |
| a form that calls your function | `<form action={fn}>` |
| the result and the waiting state | `useActionState` |
| the waiting state in a button deep inside a form | `useFormStatus` |
| to show the result at once | `useOptimistic` |
| an action without a form | `useTransition` |

## Forms with a function

`<form action={fn}>` accepts a function. React calls it with the `FormData`. There is no `preventDefault`, and after success React resets the uncontrolled fields.

## `useActionState`: result and waiting in one

```tsx run
import { useActionState } from 'react'

async function subscribe(email: string) {
  await new Promise((done) => setTimeout(done, 1000))
  return email.endsWith('.com') ? null : 'We only know addresses that end in .com.'
}

type Result = { error?: string; done?: string; email?: string }

export default function App() {
  const [result, action, isPending] = useActionState(async (_last: Result, data: FormData): Promise<Result> => {
    const email = String(data.get('email'))
    const error = await subscribe(email)
    return error ? { error, email } : { done: `Welcome, ${email}` }
  }, {})

  return (
    <form action={action}>
      <label>Email <input name="email" defaultValue={result.email ?? 'asha@dabba.in'} /></label>
      <button disabled={isPending}>{isPending ? 'Sending…' : 'Subscribe'}</button>
      {result.error && <p role="alert" className="error">{result.error}</p>}
      {result.done && <p className="ok">{result.done}</p>}
    </form>
  )
}
```

You pass a function and a first state. You get back the last **result**, an **action** for the form, and **isPending**. The function receives the previous result first and the form data second.

- **Expected** problems, such as "sold out" or "wrong address", are results. Return them.
- **Unexpected** ones may throw. They go to the closest error boundary.
- Because the form is reset after the action, return what was typed and use it as the `defaultValue`.
- Calls run one after the other, never at the same time.

The picture shows an order form with an impatient customer.

[picture]

## `useFormStatus`: the button knows

A submit button in your design system wants to know whether **its** form is busy, without a prop from every page.

```tsx
import { useFormStatus } from 'react-dom'

function SubmitButton({ children }) {
  const { pending } = useFormStatus()
  return <button disabled={pending}>{pending ? 'Please wait…' : children}</button>
}
```

It reads the form **above** it. So it must be in a component inside the `<form>`, not in the one that renders the form.

## `useOptimistic`: show it before it is true

Most requests succeed. So why wait? When you send a chat message, it appears at once, a little pale, and becomes solid when it arrives.

```tsx run
import { startTransition, useOptimistic, useState } from 'react'

const send = async (likes: number) => {
  await new Promise((done) => setTimeout(done, 1200))
  if (Math.random() < 0.4) throw new Error('No network')
  return likes
}

export default function App() {
  const [likes, setLikes] = useState(10)
  const [shown, addLike] = useOptimistic(likes, (now: number) => now + 1)
  const [error, setError] = useState('')

  function like() {
    startTransition(async () => {
      setError('')
      addLike(null) // at once
      try {
        const saved = await send(likes + 1)
        startTransition(() => setLikes(saved))
      } catch {
        startTransition(() => setError('That did not work. Please try again.'))
      }
    })
  }

  return (
    <>
      <button onClick={like} style={{ opacity: shown === likes ? 1 : 0.6 }}>♥ {shown}</button>
      {error && <p role="alert" className="error">{error}</p>}
    </>
  )
}
```

Press it a few times. Sometimes it fails, and the number goes back **by itself**. The optimistic value only lives as long as the action. Then the real state counts again.

After an `await`, state updates need their own `startTransition`. That is a known limit of React, and the docs mention it.

## A disabled button is not enough

It stops impatient fingers, but not a repeated request after a lost connection. For orders and payments, send a unique key with the attempt, and let the server ignore the second one. This is called **idempotency**, and it is a favourite question in senior interviews.

## When it goes wrong

- **"An async function with useActionState was called outside of a transition."** You called the action in `onClick`. Pass it to a form, or wrap the call in `startTransition`.
- **`useFormStatus` always says that nothing is pending.** It is used in the same component that renders the form. Move the button into its own component.
- **After an error, the typed text is gone.** React resets the form after the action. Return the values, and use them as `defaultValue`.
- **The optimistic value jumps back for a moment.** The real state was not updated before the action ended. Update it inside the action.

## Words to know

- **Action**: a function that React runs in a transition. It is often async.
- **Pending**: sent, but not finished yet.
- **Optimistic update**: showing the hoped-for result at once.
- **Idempotency key**: a unique number for each attempt, so that the server carries it out only once.
- **Server Function**: marked with `'use server'`. The browser calls it, and it runs on the server.
- **Progressive enhancement**: the form works even before the JavaScript has loaded.

## Try it yourself

1. In the first React example, keep the last three successful addresses in the result, and show them.
2. Move the button into a component `SubmitButton` that uses `useFormStatus`.
3. In the example with the likes, press five times quickly. How many requests run at the same time? What would you change for an order?

## Recap

- An action is an async function that React follows from start to end.
- `useActionState` gives result, action and waiting.
- `useFormStatus` is for buttons inside a form, `useOptimistic` for instant feedback.
- Return expected errors, throw unexpected ones.
- The server must be safe against sending twice.
