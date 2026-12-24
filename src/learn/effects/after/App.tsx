import { useEffect, useState } from 'react'
import { connect } from './kitchen'

export default function App() {
  const [city, setCity] = useState('Pune')
  return (
    <>
      <h1>Kitchen wall</h1>
      <div className="row">
        {['Pune', 'Mumbai'].map((name) => (
          <button key={name} aria-pressed={name === city} className="quiet" onClick={() => setCity(name)}>
            {name}
          </button>
        ))}
      </div>
      <Status city={city} />
    </>
  )
}

function Status({ city }: { city: string }) {
  const [status, setStatus] = useState('Connecting…')

  useEffect(() => {
    return connect(city, setStatus)
  }, [city])

  return <h2>{status}</h2>
}
