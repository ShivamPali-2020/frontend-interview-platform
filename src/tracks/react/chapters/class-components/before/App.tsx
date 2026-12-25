import { useState } from 'react'
import { Countdown } from './Countdown'

export default function App() {
  const [city, setCity] = useState('Pune')
  const [shown, setShown] = useState(true)
  return (
    <>
      <header>
        <h1>Lunch today</h1>
        {shown && <Countdown city={city} />}
      </header>
      <div className="row">
        {['Pune', 'Mumbai'].map((name) => (
          <button key={name} aria-pressed={name === city} onClick={() => setCity(name)}>{name}</button>
        ))}
        <button className="quiet" onClick={() => setShown(!shown)}>{shown ? 'Hide the countdown' : 'Show the countdown'}</button>
      </div>
    </>
  )
}
