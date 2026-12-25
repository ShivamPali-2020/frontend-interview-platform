import type { Order } from './data'
import { price } from './format'

export function Summary({ orders }: { orders: Order[] }) {
  const total = orders.reduce((sum, order) => sum + order.rupees, 0)
  const customers = new Set(orders.map((order) => order.customer)).size
  return <p className="card">{orders.length} lunches for {customers} people, {price(total)}</p>
}
