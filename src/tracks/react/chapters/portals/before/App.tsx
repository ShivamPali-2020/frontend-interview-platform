import { useState } from 'react'
import { OrderCard } from './OrderCard'

const ORDERS = [
  { dish: 'Rajma chawal', when: 'every Monday' },
  { dish: 'Curd rice', when: 'every Tuesday' },
  { dish: 'Paneer thali', when: 'every Friday' },
]

export default function App() {
  const [orders, setOrders] = useState(ORDERS)
  return (
    <>
      <h1>Your orders</h1>
      {orders.map((order) => <OrderCard key={order.dish} {...order} onCancel={() => setOrders(orders.filter((o) => o !== order))} />)}
    </>
  )
}
