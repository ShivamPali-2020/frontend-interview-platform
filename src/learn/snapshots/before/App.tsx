import { useState } from 'react'

export default function App() {
  const [count, setCount] = useState(0)
  const [message, setMessage] = useState('')

  function addOne() {
    setCount(count + 1)
  }

  function addPartyPack() {
    for (let i = 0; i < 5; i++) addOne()
    setMessage(`You have ${count} lunches`)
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
