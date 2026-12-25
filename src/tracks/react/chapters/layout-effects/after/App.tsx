import { useState } from 'react'
import { Bubble } from './Bubble'

const DISHES = [
  { id: 1, name: 'Rajma chawal', allergens: 'No nuts, no gluten. Contains milk: there is a spoon of butter on top.' },
  { id: 2, name: 'Paneer thali', allergens: 'Contains milk and gluten.' },
  { id: 3, name: 'Veg biryani', allergens: 'Contains cashew nuts.' },
]

export default function App() {
  const [open, setOpen] = useState<number>()
  return (
    <>
      <h1>Menu</h1>
      <ul>
        {DISHES.map((dish) => (
          <li key={dish.id}>
            <b>{dish.name}</b>
            <div style={{ position: 'relative' }}>
              <button
                className="quiet"
                aria-label={`Allergens of ${dish.name}`}
                aria-expanded={open === dish.id}
                onClick={() => setOpen(open === dish.id ? undefined : dish.id)}
              >
                i
              </button>
              {open === dish.id && <Bubble>{dish.allergens}</Bubble>}
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
