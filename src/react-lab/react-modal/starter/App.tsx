import { useState } from 'react'
import { Modal } from './Modal'

export default function App() {
  const [open, setOpen] = useState(false)
  return (
    <main className="p-8">
      <h1 className="mb-4 text-2xl font-semibold">Website redesign</h1>
      <button className="rounded-lg border border-red-700 px-3 py-2 text-red-700" onClick={() => setOpen(true)}>
        Delete project
      </button>
      {open && <Modal title="Delete project?">This cannot be undone.</Modal>}
    </main>
  )
}
