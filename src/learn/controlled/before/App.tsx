import { useState } from 'react'

type StepperProps = { label: string; defaultValue?: number; onChange?: (value: number) => void }

function Stepper({ label, defaultValue = 1, onChange }: StepperProps) {
  const [value, setValue] = useState(defaultValue)

  function change(next: number) {
    setValue(next)
    onChange?.(next)
  }

  return (
    <div role="group" aria-label={label} className="row">
      <h3>{label}</h3>
      <button className="quiet" aria-label="Less" onClick={() => change(value - 1)}>−</button>
      <output>{value}</output>
      <button className="quiet" aria-label="More" onClick={() => change(value + 1)}>+</button>
    </div>
  )
}

export default function App() {
  const [thalis, setThalis] = useState(1)
  return (
    <>
      <h1>Office order</h1>
      <div className="card">
        <Stepper label="Paneer thali" onChange={setThalis} />
        <p>The page will order {thalis} thalis.</p>
        <button onClick={() => setThalis(10)}>Make it 10</button>
      </div>
      <div className="card" style={{ marginTop: 12 }}>
        <Stepper label="Buttermilk" defaultValue={2} />
      </div>
    </>
  )
}
