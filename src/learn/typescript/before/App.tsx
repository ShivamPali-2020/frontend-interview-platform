type Order = {
  id: string
  dish: string
  status: 'cooking' | 'riding' | 'delivered' | 'cancelled'
  rider?: string
  at?: string
  reason?: string
}

const orders: Order[] = [
  { id: '1', dish: 'Rajma chawal', status: 'riding', rider: 'Sana' },
  { id: '2', dish: 'Paneer thali', status: 'cancelled', at: '12:40', reason: 'The kitchen is closed' },
  { id: '3', dish: 'Veg biryani', status: 'riding' },
]

function StatusLine({ order }: { order: Order }) {
  return (
    <span>
      {order.status === 'cooking' && 'Your lunch is being cooked'}
      {order.status !== 'cooking' && order.status !== 'delivered' && `Rider ${order.rider} is on the way`}
      {order.at && ` Delivered at ${order.at}`}
    </span>
  )
}

export default function App() {
  return (
    <>
      <h1>Your orders</h1>
      <ul>
        {orders.map((order) => (
          <li key={order.id}>
            <h3>{order.dish}</h3>
            <StatusLine order={order} />
          </li>
        ))}
      </ul>
    </>
  )
}
