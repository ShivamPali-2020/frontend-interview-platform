import { useState } from 'react'
import { translate } from './browser'

export default function App() {
  return (
    <>
      <div className="browser">
        <button className="quiet" onClick={() => translate(document.getElementById('page')!)}>Translate to Marathi</button>
      </div>
      <div id="page">
        <Dish />
      </div>
    </>
  )
}

function Dish() {
  const [lunches, setLunches] = useState(0)
  return (
    <>
      <h1>Rajma chawal</h1>
      <p className="card">
        {lunches > 0 && 'Thank you! '}You have ordered {lunches} lunches.{' '}
        <button onClick={() => setLunches(lunches + 1)}>One more</button>
      </p>
    </>
  )
}
