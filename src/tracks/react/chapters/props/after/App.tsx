import { useState } from 'react'

type DishData = { name: string; price: number }

const menu: DishData[] = [
  { name: 'Rajma chawal', price: 120 },
  { name: 'Paneer thali', price: 180 },
  { name: 'Veg biryani', price: 150 },
]

function Dish({ dish, discount = 0 }: { dish: DishData; discount?: number }) {
  const price = dish.price - discount
  return (
    <li>
      <h3>{dish.name}</h3>
      <span>₹{price}</span>
    </li>
  )
}

export default function App() {
  const [refreshes, setRefreshes] = useState(0)
  return (
    <>
      <header>
        <h1>Friday menu</h1>
        <button onClick={() => setRefreshes(refreshes + 1)}>Refresh the menu</button>
      </header>
      <ul>
        {menu.map((dish) => <Dish key={dish.name} dish={dish} discount={10} />)}
      </ul>
      <small>Refreshed {refreshes} times</small>
    </>
  )
}
