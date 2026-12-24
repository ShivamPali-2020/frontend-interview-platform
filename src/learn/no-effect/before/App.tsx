import { useEffect, useState } from 'react'

const dishes = ['Rajma chawal', 'Paneer thali', 'Veg biryani', 'Curd rice']

export default function App() {
  const [query, setQuery] = useState('')
  const [visible, setVisible] = useState(dishes)
  const [cart, setCart] = useState(['Curd rice']) // restored from the last visit
  const [message, setMessage] = useState('')

  useEffect(() => {
    setVisible(dishes.filter((dish) => dish.toLowerCase().includes(query.toLowerCase())))
  }, [query])

  useEffect(() => {
    setMessage(`${cart.at(-1)} added to your cart!`)
  }, [cart])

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
            <button onClick={() => setCart([...cart, dish])}>Add</button>
          </li>
        ))}
      </ul>
    </>
  )
}
