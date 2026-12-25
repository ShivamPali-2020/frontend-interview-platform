import { Profiler, useState } from 'react'
import { orders } from './data'
import { OrderList } from './OrderList'

const report = (id: string, phase: string, duration: number) => console.log(`${id}: ${duration.toFixed(0)} ms`)

export default function App() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <h1>Accounts</h1>
      <button onClick={() => setOpen(!open)}>{open ? 'Close the week' : 'Open the week'}</button>
      {open && <Profiler id="The list" onRender={report}><OrderList orders={orders} /></Profiler>}
    </>
  )
}
