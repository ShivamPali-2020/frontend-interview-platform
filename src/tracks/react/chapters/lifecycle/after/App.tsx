import { useEffect, useState } from 'react'

export default function App() {
  const [step, setStep] = useState(1)
  const [area, setArea] = useState('Kothrud')
  const [note, setNote] = useState('')

  return (
    <>
      <header>
        <h1>{step === 1 ? 'Delivery' : 'Payment'}</h1>
        <span className="muted">Step {step} of 2</span>
      </header>
      {step === 1 ? <Delivery area={area} onArea={setArea} note={note} onNote={setNote} /> : <Payment area={area} />}
      <div className="row">
        {step === 1
          ? <button onClick={() => setStep(2)}>Next</button>
          : <button className="quiet" onClick={() => setStep(1)}>Back</button>}
      </div>
    </>
  )
}

type DeliveryProps = { area: string; onArea: (area: string) => void; note: string; onNote: (note: string) => void }

function Delivery({ area, onArea, note, onNote }: DeliveryProps) {
  useEffect(() => {
    console.log('Delivery mounted')
    return () => console.log('Delivery unmounted')
  }, [])

  return (
    <div className="card">
      <label>
        Area
        <select value={area} onChange={(e) => onArea(e.target.value)}>
          <option>Kothrud</option>
          <option>Baner</option>
        </select>
      </label>
      <label>
        Note for the rider
        <input value={note} onChange={(e) => onNote(e.target.value)} />
      </label>
    </div>
  )
}

function Payment({ area }: { area: string }) {
  return <p className="card">Lunch for {area}: ₹180, cash to the rider.</p>
}
