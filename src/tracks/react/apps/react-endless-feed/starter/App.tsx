import { useState } from 'react'
import { ParcelList } from './ParcelList'
import { ParcelsProvider } from './ParcelsProvider'

export default function App() {
  const [openId, setOpenId] = useState<string | null>(null)
  return (
    <ParcelsProvider>
      <main className="mx-auto max-w-lg p-8">
        <h1 className="mb-6 text-2xl font-semibold">{openId ? `Parcel ${openId}` : 'Today'}</h1>
        {openId ? (
          <button className="rounded border border-gray-400 px-3 py-1" onClick={() => setOpenId(null)}>Back</button>
        ) : (
          <ParcelList onOpen={setOpenId} />
        )}
      </main>
    </ParcelsProvider>
  )
}
