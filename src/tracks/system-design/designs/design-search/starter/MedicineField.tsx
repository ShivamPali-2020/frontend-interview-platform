import { useState } from 'react'
import { suggest, type Medicine } from './api'

export function MedicineField() {
  const [text, setText] = useState('')
  const [items, setItems] = useState<Medicine[]>([])

  async function change(next: string) {
    setText(next)
    // TODO: every letter is a request, and nothing is remembered.
    const answer = await suggest(next)
    setItems(answer.items)
  }

  return (
    <>
      <label className="block text-sm font-medium">
        Medicine
        <input className="mt-1 w-full rounded-lg border border-gray-400 px-3 py-2 text-base font-normal" value={text} onChange={(event) => change(event.target.value)} />
      </label>
      <ul aria-label="Suggestions" className="mt-2 divide-y rounded-lg border border-gray-300">
        {items.map((item) => <li key={item.id} className="px-3 py-2">{item.name}</li>)}
      </ul>
    </>
  )
}
