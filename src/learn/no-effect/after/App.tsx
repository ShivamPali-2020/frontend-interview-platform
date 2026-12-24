import { useState } from 'react'

const dishes = ['Rajma chawal', 'Paneer thali', 'Veg biryani', 'Curd rice']

export default function App() {
  const [query, setQuery] = useState('')
  const [cart, setCart] = useState(['Curd rice']) // restored from the last visit
  const [message, setMessage] = useState('')

  const visible = dishes.filter((dish) => dish.toLowerCase().includes(query.toLowerCase()))

  function add(dish: string) {
    setCart([...cart, dish])
    setMessage(`${dish} added to your cart!`)
  }

  console.log(`render: "${query}", ${visible.length} dishes`)

  return (
    <>
      <header>
        <h1>Menu</h1>
        <span className="badge">Cart: {cart.length}</span>
      </header>
      <label>Search <input value={query} onChange={(e) => setQuery(e.target.value)} /></label>
      <p className="ok" role="status">{message}</p>
      <ul>
        {visible.map((dish) => (
          <li key={dish}>
            <h3>{dish}</h3>
            <button onClick={() => add(dish)}>Add</button>
          </li>
        ))}
      </ul>
    </>
  )
}
