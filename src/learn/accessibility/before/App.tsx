import { useState } from 'react'

const dishes = ['Rajma chawal', 'Paneer thali', 'Veg biryani']
const button = { padding: '7px 14px', borderRadius: 9, background: '#c2410c', color: '#fff', fontWeight: 600, cursor: 'pointer' }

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
            <div style={{ color: favourites.includes(dish) ? '#c2410c' : '#cdb9a2', fontSize: 22, cursor: 'pointer' }} onClick={() => toggle(dish)}>♥</div>
            <div style={button} onClick={() => setMessage(`${dish} ordered`)}>Order</div>
          </li>
        ))}
      </ul>
      {message && <p className="ok">{message}</p>}
      <p><a href="#imprint">About us</a></p>
    </>
  )
}
