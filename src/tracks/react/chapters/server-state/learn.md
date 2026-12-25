# Server state and query caches

The dishes on your screen are not your data. They are a **copy** of something in a database, and it starts to get old the moment it arrives. This kind of state has its own problems, and its own tools.

## The concept

You take a photo of the fridge and go shopping. In the shop you look at the photo. Is there still milk? Probably. But somebody at home may have finished it.

Server state is such a photo. The questions are always the same. How old may it be? When do I take a new one? What do I do when I changed something myself? `useState` answers none of them.

## What you will learn

- Why data from a server is different from other state
- How a shared cache with keys works
- What "stale while revalidate" means
- What to do after you have changed something

## In plain JavaScript

```js run
const root = document.getElementById('root')
root.innerHTML = '<p class="card" id="badge"></p><p class="card" id="inbox"></p><button>Read one message</button>'

let onTheServer = 3
const askServer = () => new Promise((done) => setTimeout(() => done(onTheServer), 600))

async function drawBadge() {
  document.getElementById('badge').textContent = `Badge: ${await askServer()} unread`
}
async function drawInbox() {
  document.getElementById('inbox').textContent = `Inbox: ${await askServer()} unread`
}
drawBadge()
drawInbox() // the second request for the same number

root.querySelector('button').onclick = async () => {
  onTheServer = Math.max(0, onTheServer - 1)
  await drawInbox() // and the badge?
}
```

Two parts ask the same question, so there are two requests. After a click the inbox is right and the badge is wrong. It has its own copy, and nobody told it.

## How React solves it

Here is the honest answer: it does not. React has no cache for requests in the browser. The community filled this gap, and the tools are excellent: **TanStack Query**, **SWR** and **RTK Query**. Frameworks such as Next.js and React Router load data on the server or in the router.

From React, these libraries use what you already know: a store outside, `useSyncExternalStore`, and one hook that subscribes a component to one entry.

The picture shows two components that both display how many lunches are left.

[picture]

## The idea: a shared cache with keys

Put a cache between the components and the server. Every piece of data has a **key**, such as `['orders', 'today']`.

- The first component that asks starts the request.
- Others who ask with the same key get the same entry. No second request.
- If an entry changes, all who use it are told.

This small version shows the core:

```tsx run
import { useEffect, useState } from 'react'

let requests = 0
const fetchStock = () => new Promise<number>((done) => {
  requests++
  console.log('request number', requests)
  setTimeout(() => done(Math.ceil(Math.random() * 50)), 700)
})

const cache = new Map<string, Promise<number>>()
const load = (key: string) => {
  if (!cache.has(key)) cache.set(key, fetchStock())
  return cache.get(key)!
}

function Stock({ place }: { place: string }) {
  const [stock, setStock] = useState<number>()
  useEffect(() => {
    let active = true
    load('stock').then((n) => { if (active) setStock(n) })
    return () => { active = false }
  }, [])
  return <p className="card">{place}: {stock ?? 'loading…'}</p>
}

export default function App() {
  return <><Stock place="Header" /><Stock place="Menu" /><Stock place="Footer" /></>
}
```

Three components, one request, one number. Remove the line with `cache.has` and always call `fetchStock()`. You get three requests and three different numbers.

What is missing here? The entry never gets old, and nobody learns about a change. That is what libraries add.

## Stale while revalidate

An entry is **fresh** for a while, and then **stale**. Stale does not mean wrong. It means: show it now, and ask again in the background.

A newsagent does it like this: they give you yesterday's paper at once, and bring today's as soon as it is delivered. You never stand in front of an empty shelf.

How long something stays fresh depends on the data. The stock of a dish: seconds. The list of cities: a day.

## With TanStack Query

This is the most common library for it. The code is a plain sketch here, because the lab does not contain it.

```tsx
const { data, isPending, error } = useQuery({
  queryKey: ['dishes', area],          // a new area is a new entry
  queryFn: () => fetchDishes(area),
  staleTime: 30_000,                   // fresh for thirty seconds
})

const order = useMutation({
  mutationFn: placeOrder,
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['dishes'] }),
})
```

- **`queryKey`** contains everything the request depends on, like the dependencies of an effect.
- **Mutations** change something on the server.
- **Invalidate** means: these entries are no longer true, load them again.

You also get repeated attempts, loading again when the window gets the focus, and protection from the race condition of chapter [[races]]. SWR and RTK Query follow the same ideas.

## After a change: three ways

- **Invalidate and load again.** Simple and right. A short wait.
- **Write the answer of the server into the cache.** No second request.
- **Optimistic:** show the result before the server answers, and take it back on failure. Feels instant, needs care. Good for a like, not for a payment.

## Do not copy it into your store

If you copy server data into Redux or `useState`, there are two copies, and only one is refreshed. Read it from the cache, and calculate the rest during rendering. Usually only a small remainder is left as real global state.

## When it goes wrong

- **After saving, the old value is back.** You did not invalidate the entry, or you did it before the server was finished. Wait for the answer first.
- **The list shows results for another filter.** The filter is missing from the key. Everything the request depends on belongs in it.
- **There are more requests than you expected.** In TanStack Query data is stale at once, and is loaded again when the window gets the focus. Set a `staleTime` that fits your data.
- **After signing out, the next person sees old data.** Clear the cache.

## Words to know

- **Server state**: a copy of data that belongs to a server.
- **Query key**: the name of an entry in the cache.
- **Stale**: possibly out of date. It can still be shown.
- **Invalidate**: mark an entry as out of date, so that it is loaded again.
- **Deduplication**: several components ask, and one request is sent.
- **Optimistic update**: showing the result before the server has confirmed it.

## Try it yourself

1. In the React example, add a button that removes the entry from the cache. Why does the page not change? What is missing?
2. Give the entries an age, and load again if one is older than five seconds.
3. Choose three kinds of data in an app that you know, and decide how long each may be stale.

## Recap

- Server state is a copy that gets old.
- One cache, one key, one request, one truth.
- Show the stale copy and refresh in the background.
- After a mutation, invalidate what it changed.
