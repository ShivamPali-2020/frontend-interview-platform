import { useState } from 'react'

type DishData = { name: string; price: number }

const menu: DishData[] = [
  { name: 'Rajma chawal', price: 120 },
  { name: 'Paneer thali', price: 180 },
  { name: 'Veg biryani', price: 150 },
]

function Dish({ dish }: { dish: DishData }) {
  dish.price -= 10 // Friday discount
  return (
    <li>
      <h3>{dish.name}</h3>
      <span>₹{dish.price}</span>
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
        {menu.map((dish) => <Dish key={dish.name} dish={dish} />)}
      </ul>
      <small>Refreshed {refreshes} times</small>
    </>
  )
}
