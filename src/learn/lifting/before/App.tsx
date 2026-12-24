import { useState } from 'react'

const dishes = ['Rajma chawal', 'Paneer thali', 'Veg biryani']

function Header() {
  const [count] = useState(0)
  return (
    <header>
      <h1>Dabba</h1>
      <span className="badge">Cart: {count}</span>
    </header>
  )
}

function Menu() {
  const [added, setAdded] = useState<string[]>([])
  return (
    <>
      <ul>
        {dishes.map((name) => (
          <li key={name}>
            <h3>{name}</h3>
            <button onClick={() => setAdded([...added, name])}>Add</button>
          </li>
        ))}
      </ul>
      <small>The menu knows about {added.length} lunches.</small>
    </>
  )
}

export default function App() {
  return (
    <>
      <Header />
      <Menu />
    </>
  )
}
