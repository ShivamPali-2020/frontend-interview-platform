import { useEffect, useState } from 'react'
import { loadParcels, type Parcel } from './api'
import { HEIGHT, ROW } from './settings'

// TODO: only the rows that one can see, and more pages while scrolling
export function ParcelList({ onOpen }: { onOpen: (id: string) => void }) {
  const [parcels, setParcels] = useState<Parcel[]>([])

  useEffect(() => {
    loadParcels().then((page) => setParcels(page.parcels), () => {})
  }, [])

  return (
    <ul role="list" aria-label="Parcels" className="overflow-y-auto rounded-lg border border-gray-300" style={{ height: HEIGHT }}>
      {parcels.map(({ id, city }) => (
        <li key={id} className="flex items-center gap-3 border-b border-gray-200 px-4" style={{ height: ROW }}>
          {id} {city}
        </li>
      ))}
    </ul>
  )
}
