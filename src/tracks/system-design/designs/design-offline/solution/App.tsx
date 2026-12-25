import { useState } from 'react'
import { clinic, setOnline } from './api'
import { ChildList } from './ChildList'

export default function App() {
  const [isOnline, setIsOnline] = useState(true)
  function turn(next: boolean) {
    setIsOnline(next)
    setOnline(next)
  }
  return (
    <main className="mx-auto max-w-lg p-6">
      <h1 className="mb-4 text-2xl font-semibold">Children in the hill village</h1>
      <ChildList />
      <fieldset className="mt-8 flex flex-wrap items-center gap-4 rounded-lg border border-dashed border-gray-400 px-4 pb-4 text-sm">
        <legend className="px-2 text-gray-600">To play with</legend>
        <label className="flex items-center gap-2"><input type="checkbox" checked={isOnline} onChange={(event) => turn(event.target.checked)} /> Network</label>
        <button onClick={clinic} className="rounded-full border border-gray-400 px-3 py-1">The clinic changes Meera</button>
      </fieldset>
    </main>
  )
}
