import { useState } from 'react'

type Dish = { name: string; price: number }
const rajma: Dish = { name: 'Rajma chawal', price: 120 }

export default function App() {
  const [items, setItems] = useState<Dish[]>([])
  const [coupon, setCoupon] = useState(0)
  const total = items.reduce((sum, dish) => sum + dish.price, 0) - coupon

  function add(dish: Dish) {
    setItems([...items, dish])
  }

  function applyCoupon() {
    setCoupon(50)
  }

  function clear() {
    setItems([])
  }

  return (
    <>
      <header>
        <h1>Your cart</h1>
        <h3>Total: ₹{total}</h3>
      </header>
      <div className="row">
        <button onClick={() => add(rajma)}>Add rajma chawal</button>
        <button className="quiet" onClick={applyCoupon}>Apply coupon (₹50)</button>
        <button className="quiet" onClick={clear}>Clear</button>
      </div>
      <p>{items.length} dishes{coupon > 0 && `, coupon ₹${coupon}`}</p>
    </>
  )
}
