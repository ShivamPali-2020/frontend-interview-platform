# React Router: pages and addresses

So far, Dabba was one page that changed its content. A real product has many pages, and each of them has an address. React knows nothing about addresses. **React Router** is the library that connects the two.

## The concept

Think of a friend who asks where you live. You can say "go in, second staircase, then ask Ravi". Or you give an address. With an address, your friend finds the flat alone, can come back next week, and can pass it on.

In an old website every address was a document on a server. A **single-page application** loads one document and exchanges the content with JavaScript. That is fast, but it breaks four things that the browser gave you for free: the link that you send, the Back button, Reload, and "open in a new tab".

A router repairs them with one idea: **the address is state, and the page follows from it.** You know this sentence already, only with other words: the UI is a function of state.

## What you will learn

- Why a `page` in `useState` is not enough
- How to connect addresses with components, also with parts that change, such as `/menu/2`
- How pages share a header without drawing it again
- When to use a link, and when to navigate from code
- Why Reload can fail in production, although it works on your laptop

## In plain JavaScript

The part of an address after `#` can change without loading a new document, and the browser tells you about it. That is enough for a small router.

```js run
const root = document.getElementById('root')
const dishes = { 1: 'Paneer thali', 2: 'Rajma chawal' }

const routes = [
  [/^\/$/, () => '<h1>Welcome</h1><a href="#/menu">See the menu</a>'],
  [/^\/menu$/, () => '<h1>Menu</h1>' + Object.keys(dishes).map((id) => `<p><a href="#/menu/${id}">${dishes[id]}</a></p>`).join('')],
  [/^\/menu\/(\d+)$/, (id) => `<h1>${dishes[id]}</h1><a href="#/menu">Back to the menu</a>`],
]

function draw() {
  const path = location.hash.slice(1) || '/'
  for (const [pattern, page] of routes) {
    const match = path.match(pattern)
    if (match) {
      root.innerHTML = `<p>Address: ${path}</p>${page(match[1])}`
      return
    }
  }
  root.innerHTML = '<h1>Nothing here</h1><a href="#/">Home</a>'
}

window.addEventListener('hashchange', draw)
draw()
```

It works, and it is short. A router is not magic. So what becomes hard?

- **Every change throws the whole page away.** A search field in the header would lose its text on each click.
- **Addresses without `#`** need the History API. It does not report your own changes, and you must catch the clicks on links yourself, but not those with Cmd or Ctrl.
- **Everything around it is manual work:** the active link, pages inside pages, waiting for data, errors.

## How React Router solves it

React Router keeps the current address in a state and hands it down with context. When the address changes, the components that depend on it render. The rest is React as you know it. So whatever is the same on both pages simply stays.

| The browser has | React Router gives you |
| --- | --- |
| one document for each address | `<Route>`: this address, this component |
| `<a>`, which loads a new document | `<Link>`, which only changes the address |
| the address as one long text | `useParams` and `useSearchParams`: the parts you need |
| Back and Forward | a new render with the older address |

The picture follows one visit through the address, the history and the page.

[picture]

## Your first routes

```tsx run
import { Link, MemoryRouter, Route, Routes, useLocation } from 'react-router'

function Address() {
  return <p className="badge">dabba.in{useLocation().pathname}</p>
}

export default function App() {
  return (
    <MemoryRouter>
      <Address />
      <nav className="row">
        <Link to="/">Home</Link>
        <Link to="/menu">Menu</Link>
        <Link to="/offers">Offers</Link>
      </nav>
      <Routes>
        <Route path="/" element={<h1>Welcome</h1>} />
        <Route path="/menu" element={<h1>Menu</h1>} />
        <Route path="*" element={<h1>Nothing here</h1>} />
      </Routes>
    </MemoryRouter>
  )
}
```

- **`Routes`** compares the address with all its routes and shows the best match. The order does not matter.
- **`*`** is for everything that no other route knows.

One word about `MemoryRouter`. In your app you write **`BrowserRouter`**, which uses the real address bar. This lab has none, so the examples keep the address in memory and print it. `MemoryRouter` is also what you use in tests. The rest is the same.

## Links are links

`<Link>` draws a normal `<a href>`. It only catches the simple click, and changes the address without loading the document again. So everything that people expect from a link still works: open in a new tab, copy the address, the keyboard, screen readers, search engines.

- **`NavLink`** also knows whether its page is open. It gets the class `active` and `aria-current="page"`.
- **`useNavigate`** is for moments when nobody clicked a link: after signing in, or after an order was saved.

```tsx
const navigate = useNavigate()

async function submit() {
  const order = await placeOrder()
  navigate(`/orders/${order.id}`)
  // navigate('/orders', { replace: true }) would replace the entry in the history,
  // so that Back does not return to the empty form.
}
```

A `<button onClick={() => navigate('/menu')}>` looks the same, but nobody can open it in a new tab. If it leads to a page, it is a link.

## Addresses with a part that changes

You do not want one route for each dish. A colon marks a part that can be anything, and `useParams` reads it.

```tsx run
import { Link, MemoryRouter, Route, Routes, useParams } from 'react-router'

const dishes = [
  { id: 1, name: 'Paneer thali', price: 190 },
  { id: 2, name: 'Rajma chawal', price: 140 },
]

function Menu() {
  return (
    <ul>
      {dishes.map((dish) => <li key={dish.id}><Link to={`/menu/${dish.id}`}>{dish.name}</Link></li>)}
      <li><Link to="/menu/99">A dish from an old link</Link></li>
    </ul>
  )
}

function DishPage() {
  const { dishId } = useParams()
  const dish = dishes.find((d) => d.id === Number(dishId))
  return (
    <>
      {dish ? <h1>{dish.name}, ₹{dish.price}</h1> : <p className="error">We have no dish with the number {dishId}.</p>}
      <Link to="/menu">Back to the menu</Link>
    </>
  )
}

export default function App() {
  return (
    <MemoryRouter initialEntries={['/menu']}>
      <Routes>
        <Route path="/menu" element={<Menu />} />
        <Route path="/menu/:dishId" element={<DishPage />} />
      </Routes>
    </MemoryRouter>
  )
}
```

Two things to remember. A parameter is always **text**: remove `Number(…)`, and no dish is found, because `1 === '1'` is false. And anybody can type anything into an address, so there must be an answer for a dish that does not exist.

## Pages inside pages

Nearly all pages of Dabba have the same header. Routes can be **nested**: the outer route draws the frame, and `<Outlet />` marks the place for the inner page.

```tsx run
import { useState } from 'react'
import { MemoryRouter, NavLink, Outlet, Route, Routes } from 'react-router'

function Layout() {
  const [note, setNote] = useState('')
  return (
    <>
      <header>
        <h1>Dabba</h1>
        <nav className="row">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/menu">Menu</NavLink>
        </nav>
      </header>
      <input aria-label="Note" placeholder="Type, then change the page" value={note} onChange={(e) => setNote(e.target.value)} />
      <Outlet />
    </>
  )
}

export default function App() {
  return (
    <MemoryRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<h2>Lunch from a kitchen near you</h2>} />
          <Route path="menu" element={<h2>Paneer thali, Rajma chawal</h2>} />
        </Route>
        <Route path="login" element={<h2>A page without the header</h2>} />
      </Routes>
    </MemoryRouter>
  )
}
```

Type a word and change the page. The word stays, because `Layout` stays. Only the content of the `Outlet` is new. This is the big difference to the small router above.

- A route **without a path** adds only a frame.
- **`index`** is the page for the address of the outer route itself.

## A title for each page

The tab of the browser, a bookmark and the history all show the title of a page. So each page should bring its own.

```tsx
<title>{`${dish.name} | Dabba`}</title>
<h1>{dish.name}</h1>
```

You can write `<title>` in any component, and React puts it into the head of the document. It does the same with `<meta>` and `<link>`. The title must be **one** text, as here. `<title>{dish.name} | Dabba</title>` has two parts, and React leaves the title empty, without a warning.

## Where the routes belong

Keep all routes together, in `app/routes.tsx`. The file reads like the table of contents of a book, and a new colleague should open it first. The pages themselves live in their features (chapter [[folders]]), and large ones are loaded with `lazy` (chapter [[lazy]]).

React Router can be used in three ways. Each contains the one before.

| Mode | You start with | You get |
| --- | --- | --- |
| Declarative | `<BrowserRouter>` | addresses, links, pages inside pages |
| Data | `createBrowserRouter([…])` | also loading, sending, waiting and errors |
| Framework | a plugin for Vite | also rendering on the server and typed addresses |

This chapter used the first. Chapter [[route-data]] uses the second, and you will see why.

## When it goes wrong

- **Clicks work, but Reload shows "404" in production.** After a reload, the browser asks the server for a file `/menu`, and there is none. The server must answer every address of the app with `index.html`. Vite does this for you on your laptop, so nobody notices earlier.
- **"useNavigate() may be used only in the context of a <Router> component."** The component that calls it is not inside the router. Often it is `App` itself, which draws the router. Put the router into `main.tsx`.
- **The header is there, the page is missing.** The layout has no `<Outlet />`.
- **You go from one dish to the next, and the amount is still 3.** The address is new, but it is the same component in the same place, so React keeps its state (chapter [[keys]]). Give it `key={dishId}`.

## Words to know

- **Route**: a rule that connects a pattern such as `/menu/:dishId` with a component.
- **Parameter**: the part of the address that changes. Always text.
- **Layout route**: a route that draws a frame around others.
- **Outlet**: the place in the frame where the inner page appears.
- **History**: the list of addresses that Back walks through.
- **Push** and **replace**: add an entry to the history, or change the last one.

## Try it yourself

1. In the example with the dishes, add a route `/menu/new` below `/menu/:dishId`, and a link to it. Which page do you see? Why does the order not matter?
2. In the last example, add a link to `/login`. What happens to the header, and to the word that you typed?
3. Open a website that you use every day, and read its addresses. Which parts are parameters? Which page would you reach if you sent the link to a friend?

## Recap

- The address is state. The page follows from it.
- `Route` connects, `Link` moves, `useParams` reads, `Outlet` places.
- A link for going somewhere, a button for doing something, `useNavigate` for the code.
- The server must answer all addresses with the same document.
