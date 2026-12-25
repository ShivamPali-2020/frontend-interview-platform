# Async Redux: requests, selectors and RTK Query

A reducer is pure, and it is finished at once. A request is neither. So where does the waiting go? This chapter gives three answers: a thunk, `createAsyncThunk`, and RTK Query, which takes the whole work off your hands.

## The concept

The cash book from chapter [[redux]] has a strict rule: write down only what has happened. You cannot write "sold: let us see". But a delivery takes three days. So what do you write? On Monday "ordered". On Thursday "arrived", or "cancelled". The waiting is not in the book. Only the events around it are.

A request becomes three possible events: **pending**, **fulfilled** and **rejected**. The reducer hears about them, and never waits. Somebody else does the waiting, a function with a strange name: the **thunk**.

## What you will learn

- Why a reducer cannot wait, and who does it instead
- How `createAsyncThunk` turns one request into three actions
- How to handle errors, double clicks and late answers
- Why some selectors need a memory
- What RTK Query does, and when you need no thunk at all

## In plain JavaScript

```js run
const root = document.getElementById('root')
root.innerHTML = '<h2></h2><button>Load the orders</button><ol></ol>'

function reducer(state, action) {
  switch (action.type) {
    case 'pending': return { status: 'Loading…', orders: [] }
    case 'fulfilled': return { status: 'Ready', orders: action.payload }
    case 'rejected': return { status: 'That did not work', orders: [] }
    default: return state
  }
}

let state = { status: 'Nothing asked yet', orders: [] }

function dispatch(action) {
  state = reducer(state, action)
  root.querySelector('h2').textContent = `${state.status}: ${state.orders.length} orders`
  root.querySelector('ol').innerHTML += `<li>${action.type}</li>`
}

async function askServer() {
  await new Promise((done) => setTimeout(done, 900))
  if (Math.random() < 0.4) throw new Error('No network')
  return ['Asha', 'Ravi', 'Meena']
}

async function loadOrders() {
  dispatch({ type: 'pending' })
  try {
    dispatch({ type: 'fulfilled', payload: await askServer() })
  } catch {
    dispatch({ type: 'rejected' })
  }
}

dispatch({ type: 'started' })
root.querySelector('button').onclick = loadOrders
```

Press the button a few times and read the list below it. The reducer never waits. `loadOrders` waits, and reports.

That is the complete idea. The trouble is the repetition. Each request in the app needs the same lines, and one of them is always forgotten. Usually it is `rejected`.

## How Redux Toolkit solves it

`dispatch` accepts only objects. A small middleware, which `configureStore` adds for you, teaches it something else: if you hand it a function, it calls the function and gives it `dispatch` and `getState`. Such a function is a **thunk**. It may wait as long as it likes.

And because the three reports are always the same, `createAsyncThunk` writes them for you.

| The work | The help |
| --- | --- |
| report the start, the success and the failure | `createAsyncThunk` |
| calculate from the state without new lists each time | `createSelector` |
| load, remember, share and refresh data of the server | RTK Query |

[picture]

## A request in a slice

```tsx run
import { configureStore, createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { Provider, useDispatch, useSelector } from 'react-redux'

async function fetchOrders() {
  await new Promise((done) => setTimeout(done, 900))
  if (Math.random() < 0.4) throw new Error('No network')
  return ['Asha', 'Ravi', 'Meena']
}

const loadOrders = createAsyncThunk('orders/load', () => fetchOrders())

type OrdersState = { status: 'idle' | 'loading' | 'ready' | 'failed'; names: string[] }

const ordersSlice = createSlice({
  name: 'orders',
  initialState: { status: 'idle', names: [] } as OrdersState,
  reducers: {},
  extraReducers: (builder) =>
    builder
      .addCase(loadOrders.pending, (state) => { state.status = 'loading' })
      .addCase(loadOrders.rejected, (state) => { state.status = 'failed' })
      .addCase(loadOrders.fulfilled, (state, action) => {
        state.status = 'ready'
        state.names = action.payload
      }),
})

const store = configureStore({ reducer: { orders: ordersSlice.reducer } })
type RootState = ReturnType<typeof store.getState>
const useAppSelector = useSelector.withTypes<RootState>()
const useAppDispatch = useDispatch.withTypes<typeof store.dispatch>()

function Orders() {
  const { status, names } = useAppSelector((state) => state.orders)
  const dispatch = useAppDispatch()
  return (
    <>
      <button disabled={status === 'loading'} onClick={() => dispatch(loadOrders())}>Load the orders</button>
      {status === 'loading' && <p>Loading…</p>}
      {status === 'failed' && <p role="alert" className="error">That did not work. Please try again.</p>}
      {status === 'ready' && <ul>{names.map((name) => <li key={name}>{name}</li>)}</ul>}
    </>
  )
}

export default function App() {
  return <Provider store={store}><Orders /></Provider>
}
```

- **One `status`, not three booleans.** You know this from chapter [[reducer]]. "Loading" and "failed" cannot both be true.
- **`idle` is not the same as empty.** Without it, the page says "no orders" before anybody has asked.
- **The typed `useAppDispatch`** knows that thunks are allowed. The normal `useDispatch` does not, and TypeScript complains.

## Errors, double clicks and late answers

`dispatch(loadOrders())` returns a promise that **never fails**. After an error it delivers the `rejected` action, like any other result. If the component itself needs to know how it ended, use `unwrap`:

```tsx
async function submit() {
  try {
    const order = await dispatch(placeOrder(cart)).unwrap()
    navigate(`/orders/${order.id}`)
  } catch {
    setMessage('The kitchen did not answer. Nothing was ordered.')
  }
}
```

- **Expected errors**, such as "sold out": return `rejectWithValue('Sold out')` in the thunk. The text arrives as `action.payload`.
- **Double requests:** the option `condition` can say no. Then the thunk does not even start.
- **Late answers:** every call has a `requestId`. Remember it in `pending`, and ignore a result with a different one. A store does not protect you from the race of chapter [[races]].

## Selectors that remember

```tsx run
import { configureStore, createSelector, createSlice } from '@reduxjs/toolkit'
import { Provider, useDispatch, useSelector } from 'react-redux'

const kitchen = createSlice({
  name: 'kitchen',
  initialState: { orders: [{ dish: 'Paneer thali', open: true }, { dish: 'Idli sambar', open: false }], bells: 0 },
  reducers: { bellRung(state) { state.bells++ } },
})
const store = configureStore({ reducer: { kitchen: kitchen.reducer } })
type RootState = ReturnType<typeof store.getState>

const selectOpen = createSelector(
  [(state: RootState) => state.kitchen.orders],
  (orders) => orders.filter((order) => order.open),
)

function NewListEachTime() {
  const open = useSelector((state: RootState) => state.kitchen.orders.filter((order) => order.open))
  console.log('NewListEachTime renders')
  return <p className="card">{open.length} open</p>
}

function WithMemory() {
  const open = useSelector(selectOpen)
  console.log('WithMemory renders')
  return <p className="card">{open.length} open</p>
}

function Bell() {
  const dispatch = useDispatch()
  return <button onClick={() => dispatch(kitchen.actions.bellRung())}>Ring the bell</button>
}

export default function App() {
  return <Provider store={store}><NewListEachTime /><WithMemory /><Bell /></Provider>
}
```

The bell has nothing to do with the orders. But `filter` builds a new list, so the first component renders after **every** action in the whole app. React Redux even warns you in the console.

**`createSelector`** takes the parts that go in, and the calculation. If the parts are the same as before, it returns the old result. No calculation, no new list, no render.

## RTK Query: the request disappears

Now look back at what we have built: a status, errors, double requests, late answers. This is the list from chapter [[server-state]], and it was about data that belongs to a server. **RTK Query** is the query library inside Redux Toolkit.

```tsx run
import { configureStore } from '@reduxjs/toolkit'
import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react'
import { Provider } from 'react-redux'

let left = 12 // on the server
const wait = () => new Promise((done) => setTimeout(done, 700))

const api = createApi({
  baseQuery: fakeBaseQuery(),
  tagTypes: ['Stock'],
  endpoints: (build) => ({
    getStock: build.query<number, void>({
      queryFn: async () => {
        console.log('GET /stock')
        await wait()
        return { data: left }
      },
      providesTags: ['Stock'],
    }),
    order: build.mutation<null, void>({
      queryFn: async () => {
        console.log('POST /orders')
        await wait()
        left--
        return { data: null }
      },
      invalidatesTags: ['Stock'],
    }),
  }),
})
const { useGetStockQuery, useOrderMutation } = api

const store = configureStore({
  reducer: { [api.reducerPath]: api.reducer },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(api.middleware),
})

function Stock({ place }: { place: string }) {
  const { data, isLoading } = useGetStockQuery()
  return <p className="card">{place}: {isLoading ? 'loading…' : `${data} left`}</p>
}

function OrderButton() {
  const [order, { isLoading }] = useOrderMutation()
  return <button disabled={isLoading} onClick={() => order()}>{isLoading ? 'Ordering…' : 'Order'}</button>
}

export default function App() {
  return <Provider store={store}><Stock place="Header" /><Stock place="Menu" /><OrderButton /></Provider>
}
```

Two components, one request. After an order, both numbers follow. The query **provides** the tag `Stock`, the mutation **invalidates** it, and so RTK Query knows what to load again.

There is no slice, no status and no effect. The Hooks were created from the names of the endpoints. With a real server you use `fetchBaseQuery({ baseUrl: '/api' })`, and an endpoint becomes one line: `query: () => '/stock'`.

## Which tool for which job?

| Situation | Tool |
| --- | --- |
| show data of the server, and the app has Redux | RTK Query |
| the same, without Redux | TanStack Query, or the loader of a route |
| a process with several steps and rules, such as a checkout | a thunk |
| something should happen after an event | `createListenerMiddleware` |
| only one component needs it, once | no Redux at all |

## One order, one place

The same order can appear in the list for today, in the search and in the details. With three copies, one of them will be wrong. A database stores each thing once, under its number, and lists contain only numbers. This is called **normalised**.

```tsx
const orders = createEntityAdapter<Order>()

initialState: orders.getInitialState({ status: 'idle' })            // { ids: [], entities: {}, status }
orders.updateOne(state, { id: 7, changes: { status: 'cooking' } })   // no searching, no map
```

It is worth it for data with many relations that you also change. For a list that you only show, a list is fine.

## When it goes wrong

- **Your `catch` never runs.** The promise of `dispatch` does not fail. Add `.unwrap()`.
- **"Actions must be plain objects."** You dispatched the promise of a normal async function. Wrap it in `createAsyncThunk`.
- **"Selector unknown returned a different result when called with the same parameters."** The selector builds a new list. Use `createSelector`.
- **After saving, the list is old.** The mutation does not invalidate the tag that the query provides.

## Words to know

- **Thunk**: a function that you dispatch. It may wait, and it reports with actions.
- **Pending, fulfilled, rejected**: the three events in the life of a request.
- **Memoized selector**: a selector that keeps its result as long as its input is the same.
- **Tag**: a label that connects queries with the mutations that make them old.
- **Normalised**: each thing is stored once, under its id.
- **Listener**: a function that runs after certain actions, for work that a reducer may not do.

## Try it yourself

1. In the plain JavaScript example, remove the case `rejected`. What stays on the page after a failure? What would a customer think?
2. In the first React example, remove `disabled` and stop the second request with `condition` instead.
3. In the RTK Query example, remove `invalidatesTags` and order. Then add a third `Stock`. How many requests are sent?

## Recap

- Reducers do not wait. A thunk waits, and reports.
- A request has one status. Failed is not the same as empty.
- A selector that builds a list needs a memory.
- For data of the server, RTK Query does all of this in a few lines.
