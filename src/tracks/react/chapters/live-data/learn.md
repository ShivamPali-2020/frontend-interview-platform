# Live data: polling, SSE and WebSockets

Until now, your app asked, and the server answered. But where is the rider? Has the kitchen started? How many portions are left? Such things change without anybody pressing a button. This chapter shows how the news gets into your app, and what can go wrong on the way.

## The concept

You are waiting for a parcel. There are three ways to find out that it has arrived:

- You go to the door every five minutes. Most of the time for nothing, and when it comes, you still notice it late. This is **polling**.
- The neighbour promises to ring your bell. You do nothing until then. This is **SSE**, Server-Sent Events.
- You stay on the phone with the neighbour. Both of you can say something at any time. This is a **WebSocket**.

None of them is the best. It depends on how fast you need to know it, and whether you have something to say, too.

## What you will learn

- What the three ways cost, and when to take which
- How a live source belongs into React
- Why messages arrive late, twice, or never
- What to do when the connection breaks
- Why not every message needs a render

## In plain JavaScript

On the left somebody asks every second. On the right somebody listens. Let it run for half a minute.

```js run
const root = document.getElementById('root')
root.innerHTML = '<div class="split"><div class="card"><h3>Asking</h3><p></p></div><div class="card"><h3>Listening</h3><p></p></div></div>'
const [asking, listening] = root.querySelectorAll('p')

// A pretend server. Now and then, something happens there.
const server = new EventTarget()
let news = 0
setInterval(() => {
  if (Math.random() > 0.25) return
  news = news + 1
  server.dispatchEvent(new Event('news'))
}, 1000)

let questions = 0
let known = 0
setInterval(() => {
  questions = questions + 1
  known = news
  asking.textContent = `${questions} questions, and ${known} times there was something new.`
}, 1000)

let messages = 0
server.addEventListener('news', () => {
  messages = messages + 1
  listening.textContent = `${messages} messages, and all of them were news.`
})
```

Asking is wasteful, but it has a great advantage: it cannot break. If one question fails, the next one comes a second later. Whoever listens has to notice by themselves that nobody is talking any more.

## How React solves it

React has no tool of its own for this. A live source is an **outside system**, and for those you already know the tool from chapter [[effects]]: connect in an effect, disconnect in its cleanup.

```tsx run
import { useEffect, useState } from 'react'

// A pretend server. It reports the place of the rider every second.
function listen(order: number, onPlace: (metres: number) => void) {
  console.log(`order ${order}: connected`)
  let metres = 0
  const timer = setInterval(() => onPlace((metres += 50)), 1000)
  return () => {
    clearInterval(timer)
    console.log(`order ${order}: disconnected`)
  }
}

function Rider({ order }: { order: number }) {
  const [metres, setMetres] = useState<number>()
  useEffect(() => listen(order, setMetres), [order])
  return <p className="card">{metres ? `The rider has come ${metres} metres.` : 'Connecting…'}</p>
}

export default function App() {
  const [order, setOrder] = useState<number>()
  return (
    <>
      <div className="row">{[7, 8].map((n) => <button key={n} aria-pressed={n === order} onClick={() => setOrder(n)}>Order {n}</button>)}</div>
      {order && <Rider key={order} order={order} />}
    </>
  )
}
```

Switch between the orders, and read the console. There is never more than one connection. With a real server, the effect looks like this:

```tsx
useEffect(() => {
  const source = new EventSource(`/orders/${order}/rider`)
  source.onmessage = (event) => setPlace(JSON.parse(event.data))
  return () => source.close()
}, [order])
```

If several components need the same source, let one of them listen, or keep it in a store outside, with `useSyncExternalStore`. Otherwise the server gets a connection for every component.

## Which way?

| | Polling | SSE | WebSocket |
| --- | --- | --- | --- |
| Who can speak | you ask, the server answers | only the server | both |
| In the browser | `fetch` and a timer | `EventSource` | `WebSocket` |
| Connects again by itself | does not need to | yes | no, you write it |
| Good for | prices, stock, states of an order | places, scores, an answer that types itself | chat, games, writing together |

Begin at the left, and go to the right only when you must. A question every ten seconds is one line in a query library: `refetchInterval: 10_000`. It even stops while nobody looks at the tab. For the number of portions, that is more than enough.

## Messages do not behave

Inside of **one** connection, messages arrive in the order in which they were sent. This makes people believe that they always do. But before that, a message has come a long way. The phone of the rider sends each place as a request of its own. Three servers work on them at the same time. One of them is slower.

So you have to expect three things: a message is **late**, it comes **twice**, or it **never** comes.

[picture]

The cure is old and simple: number the messages, **where they are made**. Then the receiver can compare. A message with a smaller number than the one you know is old news, however new it looks.

And there is an even simpler idea. Let the message carry no data at all. It only says: "something has changed at order 7". Then your app asks for the present state. An answer that says how it is **now** cannot be in the wrong order, and three bells in a row are as good as one. With a cache from chapter [[server-state]], this is `invalidateQueries` in `onmessage`.

## When the connection breaks

It will. People ride in lifts, close their laptops, and change from Wi-Fi to mobile data. Three rules help:

1. **Say it.** "Last seen 40 seconds ago" is honest. A rider who stands still on a map is a lie.
2. **Wait a little longer each time** before you try again, and add some chance: one second, two, four, eight. If a server restarts and ten thousand browsers come back in the same second, it falls over again. The problem [[retry]] is about this.
3. **First the state, then the news.** While you were away, you have missed something. So after every new connection, load the present state once, and then listen.

`EventSource` does the second one by itself, though without the longer waiting. If the messages have an `id`, it also tells the server the last one that it has seen.

## Not every message needs a render

A price can change fifty times in a second. Nobody can read this, and React would have to render each time. Keep the newest value in a ref, and look at it four times a second:

```tsx run
import { Profiler, useEffect, useRef, useState } from 'react'

function listen(onPrice: (price: number) => void) {
  let price = 1000
  const timer = setInterval(() => onPrice((price += Math.round(Math.random() * 10 - 5))), 20)
  return () => clearInterval(timer)
}

function Price({ calm }: { calm: boolean }) {
  const [price, setPrice] = useState(1000)
  const newest = useRef(1000)

  useEffect(() => {
    const stop = listen((value) => (calm ? (newest.current = value) : setPrice(value)))
    const timer = calm ? setInterval(() => setPrice(newest.current), 250) : undefined
    return () => { stop(); clearInterval(timer) }
  }, [calm])

  return <h2>₹{price}</h2>
}

export default function App() {
  const [calm, setCalm] = useState(false)
  const renders = useRef(0)

  useEffect(() => {
    const timer = setInterval(() => { console.log(`${renders.current} renders in this second`); renders.current = 0 }, 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <>
      <label><input type="checkbox" checked={calm} onChange={(e) => setCalm(e.target.checked)} /> Look four times a second</label>
      <Profiler id="price" onRender={() => { renders.current++ }}><Price calm={calm} /></Profiler>
    </>
  )
}
```

No message is lost that matters, because only the newest one counts. For a chat it would be different: there, you collect the messages in the ref, and add them together.

## When it goes wrong

- **The value jumps back and forth.** Old messages overtake new ones, or two connections are open. Look for the missing cleanup first, then number the messages.
- **After some hours, nothing comes any more, and nobody has noticed.** A dead connection looks like a quiet one. Let the server send a sign of life every 30 seconds, and connect again if it does not come.
- **The page hangs with the seventh tab.** With HTTP/1.1, a browser opens only six connections to one server, and every `EventSource` takes one for good. HTTP/2 solves this.
- **It works with one server, and not with three.** The rider talks to server A, and the customer listens to server B. The servers need something between them that passes messages on.

## Words to know

- **Polling**: asking again and again.
- **SSE**: a response that never ends, through which the server sends messages.
- **WebSocket**: a connection in which both sides can speak at any time.
- **Heartbeat**: a small message that only says "I am still here".
- **Backoff**: waiting longer after every failed attempt.

## Try it yourself

1. In the first React example, forget the cleanup: do not return what `listen` gives you. Switch the orders a few times.
2. Turn the same example into polling. What is easier now, and what gets worse?
3. In the last example, change 250 to 1000, and then to 16. From when on does it feel alive?

## Recap

- Polling cannot break. SSE lets the server speak. A WebSocket lets both speak.
- A live source is an outside system: connect in an effect, and disconnect in the cleanup.
- Number messages where they are made, or let them only ring the bell.
- Say honestly how old the news is.
