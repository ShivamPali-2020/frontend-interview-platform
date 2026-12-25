# React Router: data, filters and forms

An address says which page you want. It also says which data this page needs. If the router knows both, it can start loading at the moment of the click, before a single component is drawn.

## The concept

In a normal restaurant you arrive, sit down, read the menu and order. Only then does the kitchen begin. In a clever one, you say on the phone what you would like to eat. While you are on your way, they cook.

A component that loads its data in an effect is the first restaurant. It must arrive before it can order. A **loader** is the phone call.

The other direction is just as simple. A form sends something to an address, and afterwards the page shows the new situation. That is how the web worked long before React: a link asks, a form sends, and the page comes back fresh. React Router brings this model back, only without the white page in between.

## What you will learn

- Why data in effects makes pages slow, and how loaders avoid it
- How to keep a filter in the address
- How to send a form, and why the list is fresh afterwards
- What to do with errors, and with pages that need a login
- When you still want a query library

## In plain JavaScript

```js run
const root = document.getElementById('root')
root.innerHTML = '<div class="row"><button>One after the other</button><button>At the same time</button></div><div class="card">Choose one.</div>'
const [first, second] = root.querySelectorAll('button')
const page = root.querySelector('.card')

const answerLater = (value) => new Promise((done) => setTimeout(() => done(value), 700))
const getDish = () => answerLater('Paneer thali')
const getReviews = () => answerLater('"Like at home."')

const show = (dish, reviews, start) => {
  page.innerHTML = `<h2>${dish}</h2><p>${reviews}</p><small>ready after ${Math.round((Date.now() - start) / 100) / 10} s</small>`
}

first.onclick = async () => {
  const start = Date.now()
  page.textContent = 'Loading the dish…'
  const dish = await getDish()
  page.innerHTML = `<h2>${dish}</h2><p>Loading the reviews…</p>`
  const reviews = await getReviews() // starts only now
  show(dish, reviews, start)
}

second.onclick = async () => {
  const start = Date.now()
  page.textContent = 'Loading…'
  const [dish, reviews] = await Promise.all([getDish(), getReviews()])
  show(dish, reviews, start)
}
```

The same two questions, and twice the time. This is a **request waterfall**. Nobody writes it on purpose. In React it appears by itself when each component loads its own data, because an inner component cannot ask before it exists.

In this small example the cure is `Promise.all`. In an app the hard part is another one: who knows at the click what all parts of the next page will need?

## How React Router solves it

You describe the routes as a list of objects, outside of all components, with `createBrowserRouter`. Each object says what to show **and** what it needs. So the router knows everything before React draws anything.

| On the route | What it does | Read it with |
| --- | --- | --- |
| `loader` | gets the data before the page appears | `useLoaderData` |
| `action` | receives a form that is sent to this address | `useActionData` |
| `ErrorBoundary` | appears if something in this route fails | `useRouteError` |
| `Component` | draws the page | |

1. You click a link.
2. The router finds all routes that fit, the frame and the page in it.
3. It starts all their loaders at the same time. The old page stays.
4. When the answers are there, the new page appears, complete.

[picture]

## Loading with the route

```tsx run
import { createMemoryRouter, Link, Outlet, RouterProvider, useLoaderData, useNavigation, type LoaderFunctionArgs } from 'react-router'

const dishes: Record<string, string> = { 1: 'Paneer thali', 2: 'Rajma chawal' }

async function loadDish({ params }: LoaderFunctionArgs) {
  await new Promise((done) => setTimeout(done, 800))
  return { name: dishes[params.dishId!] }
}

function DishPage() {
  const dish = useLoaderData<typeof loadDish>()
  return <h1>{dish.name}</h1>
}

function Layout() {
  const { state } = useNavigation()
  return (
    <>
      <nav className="row">
        <Link to="/dishes/1">Dish 1</Link>
        <Link to="/dishes/2">Dish 2</Link>
        {state === 'loading' && <span className="badge">Loading…</span>}
      </nav>
      <Outlet />
    </>
  )
}

const router = createMemoryRouter([
  {
    path: '/',
    Component: Layout,
    children: [
      { index: true, element: <p>Choose a dish.</p> },
      { path: 'dishes/:dishId', loader: loadDish, Component: DishPage },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
```

Look at `DishPage`. No `useState`, no `useEffect`, no "if it is still loading". When the component is drawn, its data is there.

- The old page stays until the new one is ready. So **say that something is happening**, with `useNavigation`.
- Click "Dish 1" and quickly "Dish 2". The first visit is cancelled. The race of chapter [[races]] cannot happen here.

In your app, `createBrowserRouter` takes the place of `createMemoryRouter`.

## Filters belong in the address

Everything after the `?` in an address is a list of names and values. `useSearchParams` reads it and writes it, and it looks almost like `useState`.

```tsx run
import { MemoryRouter, useLocation, useSearchParams } from 'react-router'

const dishes = [
  { name: 'Paneer thali', veg: true },
  { name: 'Butter chicken', veg: false },
  { name: 'Idli sambar', veg: true },
]

function Menu() {
  const { pathname, search } = useLocation()
  const [params, setParams] = useSearchParams()
  const onlyVeg = params.get('diet') === 'veg'

  return (
    <>
      <p className="badge">dabba.in{pathname + search}</p>
      <label>
        <input type="checkbox" checked={onlyVeg} onChange={(e) => setParams(e.target.checked ? { diet: 'veg' } : {})} />
        Only vegetarian
      </label>
      <ul>
        {dishes.filter((dish) => dish.veg || !onlyVeg).map((dish) => <li key={dish.name}>{dish.name}</li>)}
      </ul>
    </>
  )
}

export default function App() {
  return <MemoryRouter initialEntries={['/menu']}><Menu /></MemoryRouter>
}
```

There is no state for the filter. The address **is** the state, and the checkbox shows it. Reload, Back and a link to a friend work without another line.

- Everything is **text**, and everybody can change it. `?page=abc` is possible, so check what you read.
- `setParams({ page: '2' })` replaces **all** parameters. To change one, use the function form, as shown below.
- While somebody types, pass `{ replace: true }`. Otherwise Back goes through the word letter by letter.

If the route has a loader, it runs again after each change, and reads the filter from `request.url`.

## Sending with the route

```tsx run
import { createMemoryRouter, Form, RouterProvider, useActionData, useLoaderData, useNavigation, type ActionFunctionArgs } from 'react-router'

const wait = () => new Promise((done) => setTimeout(done, 700))
const onTheServer = ['Like at home.']

async function loadReviews() {
  console.log('GET /reviews')
  await wait()
  return [...onTheServer]
}

async function addReview({ request }: ActionFunctionArgs) {
  console.log('POST /reviews')
  const text = String((await request.formData()).get('text'))
  await wait()
  if (text.length < 5) return { error: 'Please write a little more.' }
  onTheServer.push(text)
  return { error: '' }
}

function Reviews() {
  const reviews = useLoaderData<typeof loadReviews>()
  const result = useActionData<typeof addReview>()
  const { state } = useNavigation()
  return (
    <>
      <ul>{reviews.map((review, i) => <li key={i}>{review}</li>)}</ul>
      <Form method="post" key={reviews.length}>
        <label>Your review <input name="text" /></label>
        <button disabled={state !== 'idle'}>{state === 'idle' ? 'Send' : 'Sending…'}</button>
        {result?.error && <p role="alert" className="error">{result.error}</p>}
      </Form>
    </>
  )
}

const router = createMemoryRouter([
  { path: '/', loader: loadReviews, action: addReview, Component: Reviews, HydrateFallback: () => <p>Loading…</p> },
])

export default function App() {
  return <RouterProvider router={router} />
}
```

Send a review and read the console. After the `POST` there is a `GET` that nobody wrote. When an action is finished, the router runs the loaders of the page again. This is **revalidation**. In chapter [[server-state]] you did it by hand.

- After a success, an action often leads to another page: `return redirect('/orders/7')`.
- **`useFetcher`** does the same without changing the page. Use it for a heart on each dish, where several can run at once.

## When something fails

```tsx
{
  path: 'dishes/:dishId',
  loader: async ({ params }) => {
    const dish = await fetchDish(params.dishId)
    if (!dish) throw data('We do not cook this dish.', { status: 404 })
    return dish
  },
  Component: DishPage,
  ErrorBoundary: DishError,   // const error = useRouteError()
}
```

The closest `ErrorBoundary` appears in place of the page, and the frame around it stays. You know the idea from chapter [[error-boundaries]]. This one also hears errors from loaders and actions, which an error boundary of React does not.

## Pages that need a login

```tsx
{ path: 'account', middleware: [onlySignedIn], children: [/* … */] }

async function onlySignedIn({ request }) {
  if (await getUser()) return
  throw redirect(`/login?next=${encodeURIComponent(new URL(request.url).pathname)}`)
}
```

**Middleware** runs before the loaders of all routes inside. A check in a component would come too late, because the data is already on its way.

This is politeness, not protection. The browser belongs to the visitor. The server must check every request anyway.

## Loader or query library?

A loader starts early, but it has no memory: each visit asks again. A query library remembers, shares and refreshes, but on its own it starts when a component is drawn. For many apps loaders are enough. In large ones both work together: the loader fills the cache, and the component reads from it.

```tsx
loader: ({ params }) => queryClient.ensureQueryData(dishQuery(params.dishId))
```

## When it goes wrong

- **After a click, nothing happens for two seconds.** The router waits for the loader. Show the state of `useNavigation`. A slow and unimportant part can be returned as a promise without `await`, and read with `use` inside `Suspense`.
- **"useLoaderData must be used within a data router."** `<BrowserRouter>` has no loaders. Start with `createBrowserRouter`.
- **The next page opens in the middle.** The document stays the same, and with it the scroll position. Put `<ScrollRestoration />` once into the layout. New pages then start at the top, and Back returns to the old place.
- **Page 2 deletes the filter.** Keep the others with `setParams((old) => { old.set('page', '2'); return old })`.
- **After saving, the list is old.** You saved with `fetch` in a click handler, and the router knows nothing about it. Use an action.

## Words to know

- **Loader**: a function on the route that gets the data before the page appears.
- **Action**: a function on the route that receives a form.
- **Revalidation**: running the loaders again after an action, so that the page is fresh.
- **Search parameters**: the part of the address after the `?`.
- **Waterfall**: requests that wait for each other without a reason.
- **Fetcher**: loading or sending without changing the page.

## Try it yourself

1. In the example with the filter, add a search field for `?q=`. It must not delete the diet, and Back must not go through every letter.
2. In the last example, throw an error in the action. What do you see? Add an `ErrorBoundary` to the route.
3. Choose a page that you know well. Which requests does it need, and which of them really depend on each other?

## Recap

- The router knows the next page at the click. So it can load at the click.
- Filters live in the address, not in state.
- After an action, the loaders run again.
- Checks in the browser are for comfort. The server protects.
