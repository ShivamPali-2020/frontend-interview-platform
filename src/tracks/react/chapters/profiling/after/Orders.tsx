import type { Order } from './data'
import { price, time } from './format'

export function Orders({ orders }: { orders: Order[] }) {
  return <ul>{orders.map((order) => <Row key={order.id} order={order} />)}</ul>
}

function Row({ order }: { order: Order }) {
  return (
    <li>
      <span><b>{order.dish}</b> for {order.customer}</span>
      <span className="muted">{time(order.at)}</span>
      <span>{price(order.rupees)}</span>
    </li>
  )
}
