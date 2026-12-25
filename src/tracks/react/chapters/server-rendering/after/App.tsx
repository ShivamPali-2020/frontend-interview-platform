import { useEffect, useState } from 'react'
import { Browser } from './Browser'

function Page() {
  const [cart, setCart] = useState(0)
  const [time, setTime] = useState<string>()
  useEffect(() => setTime(new Date().toLocaleTimeString()), [])

  return (
    <>
      <h1>Dabba</h1>
      <p>{time && `It is ${time}. `}Order before 10:30.</p>
      <div className="row">
        <button onClick={() => setCart(cart + 1)}>Add</button>
        <span className="badge">Cart: {cart}</span>
      </div>
    </>
  )
}

export default function App() {
  return <Browser page={Page} />
}
