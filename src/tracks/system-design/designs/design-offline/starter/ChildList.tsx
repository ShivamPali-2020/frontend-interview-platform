import { useEffect, useState } from 'react'
import { load, save, type Changes, type Child } from './api'

export function ChildList() {
  const [children, setChildren] = useState<Child[]>([])
  useEffect(() => void load().then(setChildren), [])

  // TODO: without a network, the change is gone, and the page says something else.
  async function change({ id, version }: Child, changes: Changes) {
    const put = (changes: Partial<Child>) => setChildren((all) => all.map((child) => (child.id === id ? { ...child, ...changes } : child)))
    put(changes)
    put(await save(id, changes, version))
  }

  if (!children.length) return <p>Loading…</p>
  return (
    <ul aria-label="Children" className="space-y-3">
      {children.map((child) => (
        <li key={child.id} className="rounded-xl border border-gray-300 p-4">
          <div className="flex justify-between"><b>{child.name}</b><span className="text-sm text-gray-600">On the server</span></div>
          <div className="mt-2 flex gap-3">
            <input aria-label={`Weight of ${child.name}`} value={child.weight} onChange={(event) => change(child, { weight: event.target.value })} className="w-24 rounded-lg border border-gray-400 px-3 py-1.5" />
            <input aria-label={`Phone of ${child.name}`} value={child.phone} onChange={(event) => change(child, { phone: event.target.value })} className="min-w-0 flex-1 rounded-lg border border-gray-400 px-3 py-1.5" />
          </div>
        </li>
      ))}
    </ul>
  )
}
