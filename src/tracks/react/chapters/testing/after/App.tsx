import { useState } from 'react'

const dishes = [
  { name: 'Rajma chawal', price: 120 },
  { name: 'Paneer thali', price: 180 },
]

export default function App() {
  const [items, setItems] = useState<typeof dishes>([])
  const total = items.reduce((sum, item) => sum + item.price, 0)

  return (
    <>
      <header>
        <h1>Dabba</h1>
        <span className="badge">Cart: {items.length}</span>
      </header>
      <ul>
        {dishes.map((dish) => (
          <li key={dish.name}>
            <h3>{dish.name}</h3>
            <span>₹{dish.price}</span>
            <button aria-label={`Add ${dish.name}`} onClick={() => setItems([...items, dish])}>Add</button>
          </li>
        ))}
      </ul>
      <h2 className="total">Total: ₹{total}</h2>
    </>
  )
}
