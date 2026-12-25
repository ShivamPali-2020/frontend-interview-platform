import { useState } from 'react'
import type { Order } from './data'

const HEIGHT = 300
const ROW = 48

export function OrderList({ orders }: { orders: Order[] }) {
  return (
    <div role="region" aria-label="Orders" tabIndex={0} style={{ height: HEIGHT, overflow: 'auto', marginTop: 12 }}>
      {orders.map((order) => <Row key={order.id} order={order} />)}
    </div>
  )
}

function Row({ order }: { order: Order }) {
  const [checked, setChecked] = useState(false)
  return (
    <label className="row" style={{ height: ROW, margin: 0 }}>
      <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
      Order {order.id} <span className="muted">{order.dish}</span> <b>₹{order.rupees}</b>
    </label>
  )
}
