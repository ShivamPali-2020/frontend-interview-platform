import { useStore } from './store'

const dishes = ['Paneer thali', 'Rajma chawal', 'Idli sambar']

function CartBadge() {
  const { cart } = useStore()
  console.log('CartBadge renders')
  return <span className="badge">Cart: {cart.length}</span>
}

function DishRow({ dish }: { dish: string }) {
  const { cart, addDish } = useStore()
  const amount = cart.filter((d) => d === dish).length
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
  const { cart } = useStore()
  const different = [...new Set(cart)]
  console.log('Summary renders')
  return <p>Your lunch: {different.join(', ') || 'nothing yet'}</p>
}

function Note() {
  const { note, writeNote } = useStore()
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
