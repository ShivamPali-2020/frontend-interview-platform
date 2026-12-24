import { useState } from 'react'

const start = [
  { id: 'rajma', name: 'Rajma chawal', quantity: 1, address: { label: 'Home', city: 'Pune' } },
  { id: 'thali', name: 'Paneer thali', quantity: 1, address: { label: 'Home', city: 'Pune' } },
]

export default function App() {
  const [cart, setCart] = useState(start)
  const [coupon, setCoupon] = useState(false)

  function add(id: string) {
    const item = cart.find((i) => i.id === id)!
    item.quantity++
    console.log(item.name, 'quantity is now', item.quantity)
    setCart(cart)
  }

  function sendToOffice(id: string) {
    const item = cart.find((i) => i.id === id)!
    item.address.label = 'Office'
    setCart(cart)
  }

  return (
    <>
      <h1>Your cart</h1>
      <ul>
        {cart.map((item) => (
          <li key={item.id}>
            <h3>{item.name}</h3>
            <span className="badge">{item.quantity}</span>
            <button aria-label={`One more ${item.name}`} onClick={() => add(item.id)}>+</button>
            <small>{item.address.label}, {item.address.city}</small>
            <button className="quiet" onClick={() => sendToOffice(item.id)}>Send to office</button>
          </li>
        ))}
      </ul>
      <button className="quiet" onClick={() => setCoupon(!coupon)}>Show coupon box</button>
      {coupon && <label>Coupon <input /></label>}
    </>
  )
}
