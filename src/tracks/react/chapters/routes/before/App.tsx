import { useState } from 'react'
import { Browser } from './Browser'
import { dishes } from './dishes'

export default function App() {
  return (
    <Browser>
      <Dabba />
    </Browser>
  )
}

function Dabba() {
  const [page, setPage] = useState('home')
  const [dishId, setDishId] = useState(1)

  return (
    <>
      <header>
        <h1>Dabba</h1>
        <nav className="row">
          <button className="quiet" onClick={() => setPage('home')}>Home</button>
          <button className="quiet" onClick={() => setPage('menu')}>Menu</button>
        </nav>
      </header>
      {page === 'home' && <h2>Lunch from a kitchen near you</h2>}
      {page === 'menu' && <Menu onOpen={(id) => { setDishId(id); setPage('dish') }} />}
      {page === 'dish' && <DishPage id={dishId} />}
    </>
  )
}

function Menu({ onOpen }: { onOpen: (id: number) => void }) {
  return (
    <ul>
      {dishes.map((dish) => (
        <li key={dish.id}><button onClick={() => onOpen(dish.id)}>{dish.name}</button></li>
      ))}
    </ul>
  )
}

function DishPage({ id }: { id: number }) {
  const dish = dishes.find((d) => d.id === id)!
  return (
    <div className="card">
      <h2>{dish.name}</h2>
      <p>Cooked by {dish.cook}, ₹{dish.price}</p>
    </div>
  )
}
