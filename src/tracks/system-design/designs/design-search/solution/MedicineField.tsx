import { useState } from 'react'
import { useSuggestions } from './useSuggestions'

export function MedicineField() {
  const [text, setText] = useState('')
  const { items, failed, searching } = useSuggestions(text)

  return (
    <>
      <label className="block text-sm font-medium">
        Medicine
        <input className="mt-1 w-full rounded-lg border border-gray-400 px-3 py-2 text-base font-normal" value={text} onChange={(event) => setText(event.target.value)} />
      </label>
      <div className="mt-2" aria-live="polite">
        {searching && <p className="px-3 py-2 text-gray-600">Searching…</p>}
        {failed && <p role="alert" className="px-3 py-2 text-red-700">Suggestions are not available</p>}
        {items?.length === 0 && <p className="px-3 py-2 text-gray-600">No medicine found</p>}
      </div>
      {items && items.length > 0 && (
        <ul aria-label="Suggestions" className="divide-y rounded-lg border border-gray-300">
          {items.map((item) => <li key={item.id} className="px-3 py-2">{item.name}</li>)}
        </ul>
      )}
    </>
  )
}
