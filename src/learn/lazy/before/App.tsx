import { useState } from 'react'
import Report from './Report'

export default function App() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <header>
        <h1>Dabba</h1>
        <button className="quiet" onClick={() => setOpen(true)}>Open the report</button>
      </header>
      {open && <Report />}
      <ul>
        <li>Rajma chawal</li>
        <li>Paneer thali</li>
      </ul>
    </>
  )
}
