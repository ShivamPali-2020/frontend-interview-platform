import { useState } from 'react'

type StepperProps = { label: string; value?: number; defaultValue?: number; onChange?: (value: number) => void }

function Stepper({ label, value, defaultValue = 1, onChange }: StepperProps) {
  const [own, setOwn] = useState(defaultValue)
  const isControlled = value !== undefined
  const current = isControlled ? value : own

  function change(next: number) {
    if (!isControlled) setOwn(next)
    onChange?.(next)
  }

  return (
    <div role="group" aria-label={label} className="row">
      <h3>{label}</h3>
      <button className="quiet" aria-label="Less" onClick={() => change(current - 1)}>−</button>
      <output>{current}</output>
      <button className="quiet" aria-label="More" onClick={() => change(current + 1)}>+</button>
    </div>
  )
}

export default function App() {
  const [thalis, setThalis] = useState(1)
  return (
    <>
      <h1>Office order</h1>
      <div className="card">
        <Stepper label="Paneer thali" value={thalis} onChange={(next) => setThalis(Math.min(next, 12))} />
        <p>The page will order {thalis} thalis.</p>
        <button onClick={() => setThalis(10)}>Make it 10</button>
      </div>
      <div className="card" style={{ marginTop: 12 }}>
        <Stepper label="Buttermilk" defaultValue={2} />
      </div>
    </>
  )
}
