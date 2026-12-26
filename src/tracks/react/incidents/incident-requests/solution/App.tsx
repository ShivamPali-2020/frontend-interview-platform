import { useState } from 'react'
import { Counter } from './Counter'
import { useRooms } from './useRooms'

const field = 'rounded-lg border border-slate-300 px-2 py-1.5'

export default function App() {
  const [city, setCity] = useState('Goa')
  const [guests, setGuests] = useState(2)
  const [max, setMax] = useState(5000)
  const [note, setNote] = useState('')
  const rooms = useRooms({ city, guests, price: [0, max] })

  return (
    <main className="mx-auto max-w-lg space-y-4 p-5 text-slate-900">
      <h1 className="text-2xl font-bold">Free rooms</h1>
      <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <label className="flex items-center gap-2">
          City
          <select value={city} onChange={(e) => setCity(e.target.value)} className={field}><option>Goa</option><option>Udaipur</option><option>Kochi</option></select>
        </label>
        <label className="flex items-center gap-2">
          Guests
          <select value={guests} onChange={(e) => setGuests(Number(e.target.value))} className={field}><option>1</option><option>2</option><option>4</option><option>6</option></select>
        </label>
        <label className="flex items-center gap-2">
          Up to
          <select value={max} onChange={(e) => setMax(Number(e.target.value))} className={field}><option value="2000">₹ 2,000</option><option value="5000">₹ 5,000</option><option value="10000">₹ 10,000</option></select>
        </label>
      </div>
      {!rooms && <p>One moment …</p>}
      {rooms?.length === 0 && <p>Nothing is free.</p>}
      <ul className="space-y-2">
        {rooms?.map((room) => <li key={room.id} className="flex justify-between rounded-xl bg-slate-100 px-4 py-2.5"><b>{room.name}</b> ₹ {room.price.toLocaleString('en-IN')}</li>)}
      </ul>
      <label className="block text-sm">
        Notes for the trip
        <input value={note} onChange={(e) => setNote(e.target.value)} className={`${field} mt-1 w-full`} />
      </label>
      <Counter />
    </main>
  )
}
