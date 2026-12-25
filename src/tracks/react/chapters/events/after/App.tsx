import { useState } from 'react'

function Cart({ label }: { label: string }) {
  const [count, setCount] = useState(0)

  function add() {
    setCount(count + 1)
  }

  return (
    <div className="card row">
      <h3>Paneer thali</h3>
      <span className="badge">{label}: {count}</span>
      <button onClick={add}>Add</button>
    </div>
  )
}

export default function App() {
  const [hindi, setHindi] = useState(false)
  return (
    <>
      <header>
        <h1>Dabba</h1>
        <button className="quiet" onClick={() => setHindi(!hindi)}>Change language</button>
      </header>
      <Cart label={hindi ? 'टोकरी' : 'In cart'} />
    </>
  )
}
