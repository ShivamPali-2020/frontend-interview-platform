import { useState } from 'react'

export default function App() {
  const [count, setCount] = useState(0)
  const [message, setMessage] = useState('')

  function addOne() {
    setCount((c) => c + 1)
  }

  function addPartyPack() {
    const next = count + 5
    setCount((c) => c + 5)
    setMessage(`You have ${next} lunches`)
  }

  return (
    <>
      <header>
        <h1>Office order</h1>
        <span className="badge">Cart: {count}</span>
      </header>
      <div className="row">
        <button onClick={addOne}>Add one</button>
        <button onClick={addPartyPack}>Party pack (5)</button>
        <button className="quiet" onClick={() => setTimeout(addOne, 2000)}>Add in 2 seconds</button>
      </div>
      <p>{message}</p>
    </>
  )
}
