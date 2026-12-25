# Fetching data and race conditions

Almost every screen shows data from a server. The request itself is one line. The hard part is everything around it: waiting, failing, and answers that arrive in the wrong order.

## The concept

A request is **asynchronous**. You ask now, and the answer comes later. You do not know when, and you do not know whether it comes at all. In the meantime your app lives on. The person clicks something else, leaves the page or loses the network.

So a request always has three faces: **loading**, **error** and **success**. And if you send two, the second answer can arrive before the first.

## What you will learn

- How to show loading, error and success without contradictions
- What a race condition is, and how to prevent it
- What `fetch` does not tell you
- Why larger apps use a library for this

## In plain JavaScript

```js run
const root = document.getElementById('root')
root.innerHTML = '<label>Search <input></label><p class="card">Type "asha" quickly.</p>'
const result = root.querySelector('p')

// Short texts match more entries, so this server needs longer for them.
const search = (text) =>
  new Promise((done) => setTimeout(() => done(`Results for "${text}"`), 6000 / (text.length + 1)))

root.querySelector('input').oninput = async (event) => {
  result.textContent = await search(event.target.value)
}
```

Type "asha" quickly. For a moment you see the right result. Then the older answers arrive, one after the other, and in the end the page shows the results for "a".

This is not a problem of React, and not one of plain JavaScript. It is a problem of **time**. In plain JavaScript you would number your requests and ignore all answers except the newest. You would also have to notice when the search field is removed from the page.

## How React solves it

To be honest, React does not load data. It has no opinion on that. What it gives you is the right **moment**. The cleanup of an effect runs exactly when the question has changed, or when nobody needs the answer any more. That is the moment to say: "Forget the old request."

On top of this, React offers building blocks for libraries: `use` and Suspense for waiting, transitions and actions for sending. You will meet them in chapters [[suspense]], [[transitions]] and [[actions]].

## Fetching in an effect

The data on the screen should match a value, for example the chosen chef. That is synchronisation, so an effect fits. This first version is simple, and it has a mistake.

```tsx run
import { useEffect, useState } from 'react'

const wait: Record<string, number> = { Asha: 2000, Ravi: 300 }
const fetchBio = (chef: string) =>
  new Promise<string>((done) => setTimeout(() => done(`${chef} cooks since 2019.`), wait[chef]))

export default function App() {
  const [chef, setChef] = useState('Ravi')
  const [bio, setBio] = useState('')

  useEffect(() => {
    fetchBio(chef).then((text) => {
      console.log('answer:', text)
      setBio(text)
    })
  }, [chef])

  return (
    <>
      <div className="row">
        <button onClick={() => setChef('Asha')}>Asha (slow)</button>
        <button onClick={() => setChef('Ravi')}>Ravi (fast)</button>
      </div>
      <h2>{chef}</h2>
      <p>{bio}</p>
    </>
  )
}
```

Click "Asha" and quickly "Ravi". The heading says Ravi. Two seconds later the text about Asha arrives and covers the one about Ravi. Nobody made an error, the answers just came in a different order.

This is a **race condition**. You send two letters, and the older one arrives last. Without a date on it, you believe the old news.

## Ignore answers that are too late

The cleanup function runs before the next effect. It is the perfect place to say "I am no longer interested".

```tsx
useEffect(() => {
  let ignore = false
  setBio('')
  fetchBio(chef).then((text) => {
    if (!ignore) setBio(text)
  })
  return () => {
    ignore = true
  }
}, [chef])
```

Each run of the effect has its **own** `ignore`. When you switch the chef, the old run is told to be quiet. Change the example above and try the two clicks again.

With `fetch` you can go one step further and cancel the request: create an `AbortController`, pass its `signal`, and call `abort()` in the cleanup. It saves data. The error that `fetch` then throws has the name `AbortError`, and you should not show it.

The picture shows the same with two areas of a city, Kothrud and Baner.

[picture]

## Remember what the browser does not tell you

- `fetch` only fails when there is **no** answer. A 404 or a 500 counts as an answer. Check `response.ok` yourself.
- An `async` function cannot be the effect itself, because it returns a promise and not a cleanup. Define it inside and call it.

## One state for one request

`loading`, `error` and `data` as three separate states can contradict each other. One object cannot:

```tsx
type Request =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; bio: string }
```

## What the official docs recommend

Fetching in effects works, but it has weak points. Nothing is cached, so going back loads again. A parent must finish before its children start to fetch, which is called a **waterfall**. The server renders only a loading screen. And you repeat this code everywhere.

So for real apps the docs suggest the data loading of a **framework or router**, or a client cache such as TanStack Query. You should still understand the effect version. Interviewers ask for it, and every library solves exactly these problems.

## When it goes wrong

- **"Loading…" never ends.** The request failed, and nobody handled the error. Set the state in `catch` too.
- **"Unexpected token '<'" while reading JSON.** The server sent an HTML page, usually a 404 or a login page. Check `response.ok` before you call `response.json()`.
- **There are two requests at the start, in development.** That is Strict Mode again. Your cleanup ignores the first answer. In production there is only one request.
- **There are requests without end.** A dependency of the effect is an object or a function that is made in the component.
- **Old data stands under a new heading.** You did not clear the state when the question changed.

## Words to know

- **Race condition**: the result depends on which answer arrives first.
- **AbortController**: cancels a running `fetch`.
- **Waterfall**: requests that wait for each other, although they could run together.
- **Stale response**: an answer to a question that nobody asks any more.
- **Retry with backoff**: trying again, and waiting longer each time.

## Try it yourself

1. Repair the first React example with `ignore`, and try the two clicks again.
2. Let the request for Ravi fail. Show an error and a button "Try again". Hint: a state `attempt` in the dependencies.
3. Replace `bio` with one state object that has the statuses `loading`, `error` and `ready`.

## Recap

- A request can be slow, fail, or be out of date.
- The cleanup makes late answers harmless.
- Check `response.ok`.
- Use a framework or a query library in larger apps, and know what they do for you.
