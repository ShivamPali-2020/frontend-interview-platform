import { useState } from 'react'

const start = [
  { id: 'rajma', name: 'Rajma chawal', price: 120, quantity: 1 },
  { id: 'thali', name: 'Paneer thali', price: 180, quantity: 1 },
]

export default function App() {
  const [items, setItems] = useState(start)
  const [selectedId, setSelectedId] = useState<string>()

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const selected = items.find((item) => item.id === selectedId)

  function add(id: string) {
    setItems(items.map((i) => (i.id === id ? { ...i, quantity: i.quantity + 1 } : i)))
  }

  function remove(id: string) {
    setItems(items.filter((i) => i.id !== id))
  }

  return (
    <>
      <header>
        <h1>Your cart</h1>
        <h3>Total: ₹{total}</h3>
      </header>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <h3>{item.name}</h3>
            <span className="badge">{item.quantity}</span>
            <button aria-label={`One more ${item.name}`} onClick={() => add(item.id)}>+</button>
            <button className="quiet" onClick={() => setSelectedId(item.id)}>Details</button>
            <button className="quiet" onClick={() => remove(item.id)}>Remove</button>
          </li>
        ))}
      </ul>
      {selected && (
        <section className="card" aria-label="Details">
          <h3>{selected.name}</h3>
          <p>₹{selected.price} each, {selected.quantity} in the cart</p>
        </section>
      )}
    </>
  )
}
