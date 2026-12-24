import { useShallow } from 'zustand/react/shallow'
import { useStore } from './store'

const dishes = ['Paneer thali', 'Rajma chawal', 'Idli sambar']

function CartBadge() {
  const count = useStore((s) => s.cart.length)
  console.log('CartBadge renders')
  return <span className="badge">Cart: {count}</span>
}

function DishRow({ dish }: { dish: string }) {
  const amount = useStore((s) => s.cart.filter((d) => d === dish).length)
  const addDish = useStore((s) => s.addDish)
  console.log(`DishRow renders: ${dish}`)
  return (
    <li>
      <h3>{dish}</h3>
      {amount > 0 && <span className="badge">{amount} ×</span>}
      <button onClick={() => addDish(dish)}>Add</button>
    </li>
  )
}

function Summary() {
  const different = useStore(useShallow((s) => [...new Set(s.cart)]))
  console.log('Summary renders')
  return <p>Your lunch: {different.join(', ') || 'nothing yet'}</p>
}

function Note() {
  const note = useStore((s) => s.note)
  const writeNote = useStore((s) => s.writeNote)
  console.log('Note renders')
  return (
    <label>
      Note for the cook
      <input value={note} onChange={(e) => writeNote(e.target.value)} />
    </label>
  )
}

export default function App() {
  return (
    <>
      <header><h1>Dabba</h1><CartBadge /></header>
      <ul>{dishes.map((dish) => <DishRow key={dish} dish={dish} />)}</ul>
      <Summary />
      <Note />
    </>
  )
}
