# How a page gets its data

One screen often needs answers from five services. Whether that takes half a second or nine seconds depends less on the services than on how you ask them. This lesson is about trips, about who puts the answers together, and about the one slow part.

## What goes wrong

“My orders” is quick in the office. A customer far away waits for nine seconds. “Our services need 40 ms for an answer”, says the backend team, and that is true.

The page asks which orders there are. Then it asks for the first one. When this answer is there, it asks for the second one, and so on. Each answer is quick. But each question makes the whole way, there and back.

## The idea: count the trips, not the questions

[picture]

You can make a service quicker. You cannot make the distance shorter. So look for the places where one question waits for the answer to another one. Ten questions at the same time cost about one trip. Ten in a row cost ten.

## How it works: the waterfall

```js run
// A server that is 300 ms away.
const load = (id) => new Promise((done) => setTimeout(done, 300, `Order ${id}`))
const ids = [1, 2, 3, 4, 5]

const root = document.querySelector('#root')
root.innerHTML = '<button>One after the other</button> <button>All at once</button> <p>Which one is quicker?</p>'
const [chain, together] = root.querySelectorAll('button')
const text = root.querySelector('p')

async function measure(ask) {
  text.textContent = 'Loading …'
  const start = performance.now()
  const orders = await ask()
  text.textContent = `${orders.length} orders after ${Math.round(performance.now() - start)} ms`
}

chain.onclick = () => measure(async () => {
  const orders = []
  for (const id of ids) orders.push(await load(id))
  return orders
})

together.onclick = () => measure(() => Promise.all(ids.map(load)))
```

In a loop you see it at once. Between components it hides: a component loads its data, then shows its child, and only then the child begins to load. Each level is one more trip. So ask at the door. The route knows what the whole page needs, and can ask for all of it at the same time.

With HTTP/1.1, a browser opens only about six lines to one domain, and the seventh question waits. HTTP/2 sends many questions over one line.

## How it works: who puts it together?

- **REST:** each thing has its address. It is simple, and every cache understands it. The page has to ask several times.
- **BFF**, a backend for the frontend: a small server for exactly this screen. It stands next to the services, asks all of them, and answers in one trip. It should belong to the team that builds the screen.
- **GraphQL:** the page writes down which fields it needs, and gets exactly those in one trip.

The trap from above can move to the other side. If a GraphQL server asks the database once for each order, it is the same waterfall in another place. That is the **N+1 problem**. The answer is batching: collect the questions of a moment, and ask once for all of them.

## How it works: one slow part

`Promise.all` is as slow as the slowest answer. And if one fails, all of it has failed.

So ask what the visitor came for. The orders must be there. Where the parcel is can come later, in a place that is kept free for it, with its own “Loading” and its own “This did not work”. In React, that is a `Suspense` boundary and an error boundary around exactly this part.

## Choose

| You have | Take | It costs |
| --- | --- | --- |
| A screen that needs two or three things | REST, everything at the same time | Hardly anything |
| A screen made of many services, and people far away | A BFF | One more server that somebody has to look after |
| Many apps that all need something else | GraphQL | Limits for expensive questions, and less help from the caches of the web |
| One part that is slow or not important | A question and a place of its own | The page fills in pieces, so keep the space free |

## Words to know

- **Waterfall:** questions that wait for each other. It is also the name of the picture in the Network panel.
- **N+1:** one question for a list, and then one more for each row.
- **BFF:** backend for frontend.
- **Batching:** many questions in one.
- **Prefetch:** ask before somebody needs it, for example when the pointer comes close to a link.

## Say it in one minute

“First I open the Network panel and look for stairs: questions that wait for other answers. What does not depend on each other, I ask for at the same time, and as early as possible, at the route and not deep in a component. If people are far away and the screen needs many services, I put a small server next to the services, which answers in one trip. The slowest part must not hold up the rest, so it gets its own place, its own loading state and its own error. And I check that I have not only moved the waterfall behind the server.”
