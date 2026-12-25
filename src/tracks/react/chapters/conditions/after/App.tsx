import { useState } from 'react'

const menu = [
  { name: 'Rajma chawal', stock: 12 },
  { name: 'Paneer thali', stock: 3 },
  { name: 'Veg biryani', stock: 0 },
]

type DishProps = { dish: { name: string; stock: number }; onOrder: () => void }

function Dish({ dish, onOrder }: DishProps) {
  if (dish.stock === 0) {
    return (
      <li>
        <h3>{dish.name}</h3>
        <span className="badge off">Sold out</span>
      </li>
    )
  }

  return (
    <li>
      <h3>{dish.name}</h3>
      <span className="badge">{dish.stock} left</span>
      <button onClick={onOrder}>Order</button>
    </li>
  )
}

export default function App() {
  const [message, setMessage] = useState('')
  return (
    <>
      <h1>Today</h1>
      <ul>
        {menu.map((dish) => (
          <Dish key={dish.name} dish={dish} onOrder={() => setMessage(`Paid for ${dish.name}`)} />
        ))}
      </ul>
      {message && <p className="ok">{message}</p>}
    </>
  )
}
