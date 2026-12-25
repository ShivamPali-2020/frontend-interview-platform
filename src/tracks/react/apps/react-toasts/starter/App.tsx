import { useState } from 'react'
import { ORDERS, ship } from './orders'
import { Toaster } from './Toaster'
import { toast } from './toasts'

const button = 'rounded-lg border border-gray-400 px-3 py-1'

export default function App() {
  const [orders, setOrders] = useState(ORDERS)

  function remove(order: string) {
    setOrders(orders.filter((other) => other !== order))
    const run = () => setOrders((now) => ORDERS.filter((other) => other === order || now.includes(other)))
    toast(`${order} is deleted`, { label: 'Undo', run })
  }

  return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="mb-6 text-2xl font-semibold">Warehouse</h1>
      <ul className="space-y-3">
        {orders.map((order) => (
          <li key={order} className="flex items-center gap-2">
            <span className="flex-1">{order}</span>
            <button className={button} aria-label={`Ship ${order}`} onClick={() => void ship(order)}>Ship</button>
            <button className={button} aria-label={`Delete ${order}`} onClick={() => remove(order)}>Delete</button>
          </li>
        ))}
      </ul>
      <Toaster />
    </main>
  )
}
