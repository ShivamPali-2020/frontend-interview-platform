import { useActionState } from 'react'
import { placeOrder } from './api'

type State = { orders: string[]; address: string; error: string }

async function order(previous: State, form: FormData): Promise<State> {
  const address = String(form.get('address'))
  try {
    await placeOrder(address)
    return { orders: [...previous.orders, address], address: '', error: '' }
  } catch {
    return { ...previous, address, error: 'The kitchen is closed. Nothing was ordered.' }
  }
}

export default function App() {
  const [state, submit, isPending] = useActionState(order, { orders: [], address: '', error: '' })

  return (
    <>
      <h1>Checkout</h1>
      <form action={submit}>
        <label>Address <input name="address" defaultValue={state.address} /></label>
        {state.error && <p role="alert" className="error">{state.error}</p>}
        <button disabled={isPending}>{isPending ? 'Ordering…' : 'Place order'}</button>
      </form>
      <h2>Orders: {state.orders.length}</h2>
      <ul>{state.orders.map((address, i) => <li key={i}>Lunch for {address}</li>)}</ul>
    </>
  )
}
