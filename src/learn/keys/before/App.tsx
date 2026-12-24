import { useState } from 'react'

const today = [
  { id: 'a7', customer: 'Imran', dish: 'Rajma chawal' },
  { id: 'b2', customer: 'Asha', dish: 'Paneer thali' },
  { id: 'c9', customer: 'Ravi', dish: 'Veg biryani' },
]

export default function App() {
  const [orders, setOrders] = useState(today)

  function finish(id: string) {
    setOrders(orders.filter((order) => order.id !== id))
  }

  return (
    <>
      <h1>Kitchen</h1>
      <ul>
        {orders.map((order, index) => (
          <li key={index}>
            <h3>{order.customer}</h3>
            <small>{order.dish}</small>
            <input aria-label={`Note for ${order.customer}`} placeholder="Note for the cook" />
            <button onClick={() => finish(order.id)}>Done</button>
          </li>
        ))}
      </ul>
    </>
  )
}
