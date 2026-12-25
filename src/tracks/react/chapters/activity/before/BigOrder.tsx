import { useState } from 'react'

export function BigOrder() {
  const [people, setPeople] = useState<string[]>([])
  const [name, setName] = useState('')

  function add() {
    if (!name) return
    setPeople([...people, name])
    setName('')
  }

  return (
    <>
      <div className="row">
        <label>Name <input value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} /></label>
        <button onClick={add}>Add</button>
      </div>
      <p role="status">{people.length} people: {people.join(', ') || 'nobody yet'}</p>
      <label>Note for the kitchen <input defaultValue="" /></label>
    </>
  )
}
