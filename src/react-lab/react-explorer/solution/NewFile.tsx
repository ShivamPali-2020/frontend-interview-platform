import { useState, type KeyboardEvent } from 'react'

type NewFileProps = { taken: string[]; onCreate: (name: string) => void; onCancel: () => void }

export function NewFile({ taken, onCreate, onCancel }: NewFileProps) {
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') onCancel()
    if (event.key !== 'Enter') return
    const clean = name.trim()
    if (!clean) setError('Enter a name')
    else if (taken.includes(clean.toLowerCase())) setError(`${clean} already exists`)
    else onCreate(clean)
  }

  return (
    <li role="none">
      <label className="text-sm">
        Name{' '}
        <input
          autoFocus
          className="rounded border border-gray-400 px-1"
          value={name}
          onChange={(event) => {
            setName(event.target.value)
            setError('')
          }}
          onKeyDown={onKeyDown}
        />
      </label>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </li>
  )
}
