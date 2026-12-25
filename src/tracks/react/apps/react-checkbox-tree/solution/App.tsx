import { useState } from 'react'
import { saveCard } from './api'
import { hospital, opened, type Place } from './data'
import { PlaceItem, type Card } from './PlaceItem'
import { doorsOf, findDoors } from './places'

const allDoors = hospital.flatMap(doorsOf)

export default function App() {
  // Only doors have a state. Everything about groups is calculated.
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set(opened))
  const [saved, setSaved] = useState(open)
  const [shown, setShown] = useState<ReadonlySet<string>>(new Set())
  const [search, setSearch] = useState('')

  const text = search.trim().toLowerCase()
  const places = text ? findDoors(hospital, text) : hospital
  const added = [...open].filter((id) => !saved.has(id))
  const removed = [...saved].filter((id) => !open.has(id))

  const card: Card = {
    isOpen: (id) => open.has(id),
    change(doors: Place[], on: boolean) {
      const next = new Set(open)
      for (const { id } of doors) on ? next.add(id) : next.delete(id)
      setOpen(next)
    },
    // While searching, everything is shown. What was open before is not touched.
    isShown: (id) => !!text || shown.has(id),
    toggleShown(id) {
      if (text) return
      const next = new Set(shown)
      if (!next.delete(id)) next.add(id)
      setShown(next)
    },
  }

  async function save() {
    const now = open
    await saveCard({ added, removed })
    setSaved(now)
  }

  return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="text-2xl font-semibold">Card of a nurse</h1>
      <p className="mt-1 mb-6 text-gray-600">{`${open.size} of ${allDoors.length} doors`}</p>
      <label className="mb-4 flex flex-col text-sm">
        Find a door
        <input className="rounded-lg border border-gray-400 px-3 py-2 text-base" value={search} onChange={(event) => setSearch(event.target.value)} />
      </label>
      <ul>{places.map((place) => <PlaceItem key={place.id} place={place} card={card} />)}</ul>
      <button className="mt-6 rounded-lg bg-gray-900 px-4 py-2 text-white disabled:opacity-40" disabled={!added.length && !removed.length} onClick={save}>
        Save
      </button>
    </main>
  )
}
