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
        {/* A translation takes out texts. The elements around them stay, so React finds its way. */}
        {lunches > 0 && <span>Thank you! </span>}
        <span>You have ordered </span>
        <b>{lunches}</b>
        <span> lunches. </span>
        <button onClick={() => setLunches(lunches + 1)}>One more</button>
      </p>
    </>
  )
}
