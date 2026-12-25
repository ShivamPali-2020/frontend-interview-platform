import { useEffect, useState, useSyncExternalStore } from 'react'
import { createStore } from './createStore'
import { FIELDS, isWaiting, valueOf } from './entry'

const LABELS = { weight: 'Weight', phone: 'Phone' }

export function ChildList() {
  const [store] = useState(createStore)
  const entries = useSyncExternalStore(store.subscribe, store.get)
  useEffect(() => store.start(), [store])

  if (!entries.length) return <p>Loading…</p>
  return (
    <ul aria-label="Children" className="space-y-3">
      {entries.map((entry) => {
        const { id, name } = entry.server
        return (
          <li key={id} className="rounded-xl border border-gray-300 p-4">
            <div className="flex justify-between"><b>{name}</b><span className="text-sm text-gray-600">{isWaiting(entry) ? 'Saved on the tablet' : 'On the server'}</span></div>
            <div className="mt-2 flex gap-3">
              {FIELDS.map((field) => (
                <input key={field} aria-label={`${LABELS[field]} of ${name}`} value={valueOf(entry, field)} onChange={(event) => store.change(id, field, event.target.value)} className={`${field === 'weight' ? 'w-24' : 'min-w-0 flex-1'} rounded-lg border border-gray-400 px-3 py-1.5`} />
              ))}
            </div>
            {FIELDS.filter((field) => field in entry.questions).map((field) => (
              <p key={field} role="alert" className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                The clinic has written {entry.questions[field]}
                <button onClick={() => store.decide(id, field, 'mine')} className="rounded-full border border-gray-400 px-3 py-1">Keep mine</button>
                <button onClick={() => store.decide(id, field, 'theirs')} className="rounded-full border border-gray-400 px-3 py-1">Take theirs</button>
              </p>
            ))}
          </li>
        )
      })}
    </ul>
  )
}
