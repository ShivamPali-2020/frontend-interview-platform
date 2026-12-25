import { lazy, Suspense, useState } from 'react'

const Report = lazy(async () => {
  await new Promise((resolve) => setTimeout(resolve, 900)) // a slow network, only for this lab
  return import('./Report')
})

export default function App() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <header>
        <h1>Dabba</h1>
        <button className="quiet" onClick={() => setOpen(true)}>Open the report</button>
      </header>
      {open && (
        <Suspense fallback={<p>Loading the report…</p>}>
          <Report />
        </Suspense>
      )}
      <ul>
        <li>Rajma chawal</li>
        <li>Paneer thali</li>
      </ul>
    </>
  )
}
