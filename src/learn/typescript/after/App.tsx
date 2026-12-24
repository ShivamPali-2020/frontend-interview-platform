type Order = { id: string; dish: string } & (
  | { status: 'cooking' }
  | { status: 'riding'; rider: string }
  | { status: 'delivered'; at: string }
  | { status: 'cancelled'; reason: string }
)

const orders: Order[] = [
  { id: '1', dish: 'Rajma chawal', status: 'riding', rider: 'Sana' },
  { id: '2', dish: 'Paneer thali', status: 'cancelled', reason: 'The kitchen is closed' },
  { id: '3', dish: 'Veg biryani', status: 'cooking' },
]

function StatusLine({ order }: { order: Order }) {
  switch (order.status) {
    case 'cooking':
      return <span>Your lunch is being cooked</span>
    case 'riding':
      return <span>Rider {order.rider} is on the way</span>
    case 'delivered':
      return <span>Delivered at {order.at}</span>
    case 'cancelled':
      return <span className="error">Cancelled: {order.reason}</span>
    default:
      return order satisfies never
  }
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
