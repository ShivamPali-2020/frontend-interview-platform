# Server rendering and Server Components

So far React ran in the browser. The server sent an almost empty page, and the content appeared after the JavaScript had loaded. React can also run on the **server** and send finished HTML. That is faster for the visitor, and it brings a new kind of bug.

## The concept

Somebody has to turn your components into HTML. It can happen in the browser of the visitor, on your server for each request, or on your computer while building. The question behind it is always the same: **who does the work, and when?**

The earlier it happens, the sooner the visitor sees something. The later it happens, the more it can know about the visitor.

## What you will learn

- The three ways to get a page, and when to choose which
- What hydration is, and why the first render has to match
- How a page can arrive in pieces
- What Server Components are, and what `'use client'` means

## In plain JavaScript

Finished HTML from a server is not new. The web worked like this for decades.

```js run
const root = document.getElementById('root')

// 1. The server sends finished HTML, made by PHP, Java or Python.
root.innerHTML = '<button>0 lunches</button>'

// 2. Some JavaScript in the browser makes it work.
let count = 0
root.querySelector('button').onclick = (event) => {
  count++
  event.target.textContent = `${count} lunches`
}
```

This is fast and simple, and for many websites it is still right. The weak point is that the same button exists **twice**: as a template on the server, and as code in the browser, often in two languages. If you change the text in one place, you have to remember the other.

## How React solves it

With React there is **one** component for both sides. The server calls it and sends the HTML. The browser calls the same function again, finds that the HTML is already there, and only adds the event handlers. The page is visible early, and comes alive a moment later.

## Three ways to get a page

- **In the browser (CSR):** an empty page, then JavaScript, then content. Fine for tools behind a login.
- **On the server for each request (SSR):** finished HTML at once. Good for pages that are personal or change often.
- **While building the app (SSG):** HTML made once and served as a file. Fastest, for content that rarely changes.

The last two can be mixed on one page. The frame is made while building, and the personal parts are filled in for each request. This is **partial pre-rendering**, and React can do it since 19.2.

It is like furniture. CSR sends a box with parts and instructions. SSR sends the assembled table. You can see it at once, but the drawers open only after somebody has connected them.

## Hydration: making HTML work

HTML from the server is only a picture. The buttons do nothing yet. In the browser React runs your components once more, compares the result with the HTML that is already there, and attaches the event handlers. This is **hydration**.

```tsx run
import { useState } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'

function Lunch() {
  const [n, setN] = useState(0)
  return <button onClick={() => setN(n + 1)}>{n} lunches</button>
}

export default function App() {
  const [html] = useState(() => renderToString(<Lunch />)) // plays the server
  const [ready, setReady] = useState(false)
  return (
    <>
      <pre className="card">{html}</pre>
      <div id="server-html" dangerouslySetInnerHTML={{ __html: html }} />
      <p>
        <button className="quiet" disabled={ready} onClick={() => { hydrateRoot(document.getElementById('server-html')!, <Lunch />); setReady(true) }}>
          {ready ? 'Hydrated' : 'Hydrate'}
        </button>
      </p>
    </>
  )
}
```

First press "0 lunches". Nothing happens. Then press "Hydrate" and try again.

## The first render must be the same

React expects the first render in the browser to give **exactly** the HTML of the server. If not, you see a "hydration mismatch". React then throws the HTML of that area away and builds it again, and your advantage is gone.

Typical reasons:

- `new Date()`, `Math.random()`
- `window`, `localStorage`, the width of the screen
- a time zone or language that differs between server and browser
- invalid HTML, such as a `<div>` in a `<p>`

The cure: render first what both sides know. Add what only the browser knows afterwards, in an effect. Or, for values from outside, use the third argument of `useSyncExternalStore`, which gives the value for the server.

And some parts make sense only in the browser. Since React 19.3 they can say so:

```tsx
import { use } from 'react'
import { browser } from 'react-dom'

function SavedNote() {
  use(browser())                                  // the server stops here
  return <p>{localStorage.getItem('note')}</p>
}

<Suspense fallback={<p>…</p>}><SavedNote /></Suspense>
```

The server sends the fallback, and the browser draws the real content. That is not a mismatch, and needs no effect.

`suppressHydrationWarning` silences one element. Use it for a time stamp, not as a habit.

## Streaming: do not wait for the slowest part

With `renderToString` the visitor waits until everything is ready. With **streaming**, the server sends the page in pieces. Each `<Suspense>` boundary is a place where a piece may come later: first the fallback, then the content, without extra work in the browser.

React also hydrates in pieces. If you click on a part that is not ready, that part is moved to the front.

## Server Components: code that never travels

With SSR, all components still run twice, and their code goes to the browser. **Server Components** run **only** on the server or while building.

```tsx
// Server Component: no JavaScript in the browser
export default async function Menu() {
  const dishes = await db.dishes.findMany()     // directly to the database
  return dishes.map((dish) => <OrderButton key={dish.id} dish={dish} />)
}

// OrderButton.tsx
'use client'                                    // from here on: browser
export function OrderButton({ dish }) { const [n, setN] = useState(0) … }
```

- **Server:** may be `async`, reads data, keeps secrets and large libraries away from the browser. No state, no effects, no event handlers.
- **Client:** everything you learned so far. Despite the name, it is also rendered on the server for the first HTML.
- `'use client'` marks the **border**. What this file imports belongs to the browser as well. So place it low, at the button and not at the page.
- Props that cross the border must be serializable: data yes, ordinary functions no.
- A Client Component cannot import a Server Component, but it can receive one as `children`.
- Three Server Components need the same user? Wrap the function that loads it in `cache` from `react`. Then the database is asked once for each request.
- A context is created in a client file. Since React 19.3, a Server Component can place it in the tree, but it cannot read it.

You use them through a framework such as Next.js.

The picture compares the three ways on a slow phone.

[picture]

## When it goes wrong

- **"Hydration failed because the server rendered HTML didn't match the client."** The first render is different. Look for dates, random numbers, checks for `window`, and invalid HTML.
- **"window is not defined."** Code that runs while rendering on the server uses the browser. Move it into an effect or a handler.
- **The button does nothing for two seconds.** The HTML is there, but the JavaScript is not yet. Send less code, and use forms that work without it.
- **"This React Hook only works in a Client Component."** Add `'use client'`, but as low in the tree as possible.
- **A secret appears in the browser.** A client file imported a module that was meant for the server. The package `server-only` turns this into a build error.

## Words to know

- **CSR**: the browser renders the page.
- **SSR**: the server renders it for each request.
- **SSG**: it is rendered once, while building.
- **Hydration**: React connects existing HTML with your components.
- **Streaming**: sending a page in pieces.
- **Server Component**: runs only on the server or while building. Its code is never sent.
- **Client Component**: runs in the browser, and also on the server for the first HTML.

## Try it yourself

1. In the example, show a random number in `Lunch` and press "Hydrate". Read the message in the console and explain it.
2. For five pages of a shop (home, search, product, cart, admin area), decide: CSR, SSR or SSG? Give a reason for each.
3. Which parts of the page that you are reading could be Server Components, and which ones need the browser?

## Recap

- Server rendering shows content early. Hydration makes it work.
- The first render must be equal on both sides.
- Suspense boundaries let the page arrive in pieces.
- Server Components send no code. `'use client'` marks where the browser begins.
