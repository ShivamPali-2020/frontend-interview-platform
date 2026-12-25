import { useState } from 'react'

const dishes = ['Rajma chawal', 'Paneer thali', 'Veg biryani']

function Header({ count }: { count: number }) {
  return (
    <header>
      <h1>Dabba</h1>
      <span className="badge">Cart: {count}</span>
    </header>
  )
}

function Menu({ onAdd }: { onAdd: (name: string) => void }) {
  return (
    <ul>
      {dishes.map((name) => (
        <li key={name}>
          <h3>{name}</h3>
          <button onClick={() => onAdd(name)}>Add</button>
        </li>
      ))}
    </ul>
  )
}

export default function App() {
  const [cart, setCart] = useState<string[]>([])
  return (
    <>
      <Header count={cart.length} />
      <Menu onAdd={(name) => setCart([...cart, name])} />
    </>
  )
}
