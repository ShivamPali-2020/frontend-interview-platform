import { useState } from 'react'
import { NameField } from './NameField'
import { plan, type Named } from './plan'

const rename = (all: Named[], id: number, name: string) => all.map((one) => (one.id === id ? { ...one, name } : one))

export default function App() {
  const [guests, setGuests] = useState(plan.guests)
  const [tables, setTables] = useState(plan.tables)

  function Row({ guest, number }: { guest: Named; number: number }) {
    return (
      <li className="flex items-start gap-3">
        <span className="w-6 pt-2 text-right text-slate-500">{number}</span>
        <div className="flex-1"><NameField label={`Guest ${number}`} name={guest.name} onName={(name) => setGuests(rename(guests, guest.id, name))} /></div>
      </li>
    )
  }

  return (
    <main className="mx-auto max-w-lg space-y-4 p-5 text-slate-900">
      <h1 className="text-2xl font-bold">Divya and Arnav</h1>
      <h2 className="font-bold">Guests</h2>
      <ol className="space-y-2">
        {guests.map((guest, i) => <Row key={guest.id} guest={guest} number={i + 1} />)}
      </ol>
      <h2 className="font-bold">Tables</h2>
      <div className="grid grid-cols-2 gap-2">
        {tables.map((table, i) => <NameField key={table.name} label={`Table ${i + 1}`} name={table.name} onName={(name) => setTables(rename(tables, table.id, name))} />)}
      </div>
    </main>
  )
}
