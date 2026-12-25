import { useState, type SubmitEvent } from 'react'
import { placeOrder } from './api'

export default function App() {
  const [orders, setOrders] = useState<string[]>([])

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const address = String(form.get('address'))
    await placeOrder(address)
    setOrders((all) => [...all, address])
  }

  return (
    <>
      <h1>Checkout</h1>
      <form onSubmit={handleSubmit}>
        <label>Address <input name="address" /></label>
        <button>Place order</button>
      </form>
      <h2>Orders: {orders.length}</h2>
      <ul>{orders.map((address, i) => <li key={i}>Lunch for {address}</li>)}</ul>
    </>
  )
}
