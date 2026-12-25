import { useState } from 'react'

const dishes = ['Rajma chawal', 'Paneer thali', 'Veg biryani']

export default function App() {
  const [favourites, setFavourites] = useState<string[]>([])
  const [message, setMessage] = useState('')

  function toggle(dish: string) {
    setFavourites(favourites.includes(dish) ? favourites.filter((f) => f !== dish) : [...favourites, dish])
  }

  return (
    <>
      <h1>Today</h1>
      <ul>
        {dishes.map((dish) => (
          <li key={dish}>
            <h3>{dish}</h3>
            <button className="quiet" aria-label={`Favourite ${dish}`} aria-pressed={favourites.includes(dish)} onClick={() => toggle(dish)}>♥</button>
            <button aria-label={`Order ${dish}`} onClick={() => setMessage(`${dish} ordered`)}>Order</button>
          </li>
        ))}
      </ul>
      <p role="status" className="ok">{message}</p>
      <p><a href="#imprint">About us</a></p>
    </>
  )
}
