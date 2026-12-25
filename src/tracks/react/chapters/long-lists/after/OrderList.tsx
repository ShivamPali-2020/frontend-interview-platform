import { useState } from 'react'
import type { Order } from './data'

const HEIGHT = 300
const ROW = 48
const EXTRA = 4 // rows above and below, so that fast scrolling shows no gaps

export function OrderList({ orders }: { orders: Order[] }) {
  const [top, setTop] = useState(0) // the number of the first visible row
  const [checked, setChecked] = useState<ReadonlySet<number>>(new Set())

  const first = Math.max(0, top - EXTRA)
  const visible = orders.slice(first, top + Math.ceil(HEIGHT / ROW) + 1 + EXTRA)

  function toggle(id: number) {
    const next = new Set(checked)
    if (!next.delete(id)) next.add(id)
    setChecked(next)
  }

  return (
    <div role="region" aria-label="Orders" tabIndex={0} style={{ height: HEIGHT, overflow: 'auto', marginTop: 12 }} onScroll={(e) => setTop(Math.floor(e.currentTarget.scrollTop / ROW))}>
      <div style={{ height: orders.length * ROW, position: 'relative' }}>
        {visible.map((order, i) => (
          <div key={order.id} style={{ position: 'absolute', top: (first + i) * ROW, width: '100%' }}>
            <Row order={order} checked={checked.has(order.id)} onToggle={() => toggle(order.id)} />
          </div>
        ))}
      </div>
    </div>
  )
}

function Row({ order, checked, onToggle }: { order: Order; checked: boolean; onToggle: () => void }) {
  return (
    <label className="row" style={{ height: ROW, margin: 0 }}>
      <input type="checkbox" checked={checked} onChange={onToggle} />
      Order {order.id} <span className="muted">{order.dish}</span> <b>₹{order.rupees}</b>
    </label>
  )
}
