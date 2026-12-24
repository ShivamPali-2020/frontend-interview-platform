import { useState } from 'react'
import { Menu } from './Menu'

export default function App() {
  return (
    <>
      <NoteField />
      <Menu />
    </>
  )
}

function NoteField() {
  const [note, setNote] = useState('')
  return (
    <>
      <label>
        Note for the rider
        <input value={note} onChange={(e) => setNote(e.target.value)} />
      </label>
      <small>{note.length} of 80 letters</small>
    </>
  )
}
