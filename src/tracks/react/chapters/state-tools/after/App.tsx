import { useState } from 'react'
import { addToCart, useCart } from './cartStore'

const dishes = ['Dal tadka', 'Dal makhani', 'Paneer thali']

function Menu() {
  const [query, setQuery] = useState('') // in the real app: a search parameter in the URL
  console.log('Menu renders')
  return (
    <>
      <label>Search <input value={query} onChange={(e) => setQuery(e.target.value)} /></label>
      <ul>
        {dishes.filter((dish) => dish.toLowerCase().includes(query.toLowerCase())).map((dish) => (
          <li key={dish}><h3>{dish}</h3><button onClick={() => addToCart(dish)}>Add</button></li>
        ))}
      </ul>
    </>
  )
}

function CartBadge() {
  const count = useCart((cart) => cart.length)
  console.log('CartBadge renders')
  return <span className="badge">Cart: {count}</span>
}

function CartList() {
  const cart = useCart((cart) => cart)
  console.log('CartList renders')
  return <small>{cart.join(', ') || 'Nothing in the cart yet'}</small>
}

export default function App() {
  return (
    <>
      <header><h1>Dabba</h1><CartBadge /></header>
      <Menu />
      <CartList />
    </>
  )
}
