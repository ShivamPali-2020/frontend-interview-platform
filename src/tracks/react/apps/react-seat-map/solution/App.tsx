import { useCallback, useState, type SubmitEvent } from 'react'
import { MOST, rows } from './data'
import { SeatButton } from './SeatButton'
import { findTogether, lonelyIn, seatsOf } from './seats'

// The hall never changes, so its seats are listed once.
const hall = rows.map((row) => ({ row, seats: seatsOf(row) }))
const allSeats = hall.flatMap(({ seats }) => seats)
const rupees = (amount: number) => `₹${amount.toLocaleString('en-IN')}`

export default function App() {
  const [chosen, setChosen] = useState<ReadonlySet<string>>(new Set())
  const [missing, setMissing] = useState(0)
  const [booked, setBooked] = useState(false)

  const isChosen = (id: string) => chosen.has(id)
  const mine = allSeats.filter(({ id }) => isChosen(id))
  const lonely = rows.flatMap((row) => lonelyIn(row, isChosen))
  const full = chosen.size >= MOST
  const nameOf = (seat: { row: { name: string }; number: number }) => `${seat.row.name}${seat.number}`

  // Without `chosen` in it, so that it stays the same function for ever.
  const toggle = useCallback((id: string) => {
    setMissing(0)
    setBooked(false)
    setChosen((before) => {
      const next = new Set(before)
      if (!next.delete(id)) next.add(id)
      return next
    })
  }, [])

  function find(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const count = Number(new FormData(event.currentTarget).get('count'))
    const found = findTogether(rows, count)
    setBooked(false)
    setChosen(new Set(found))
    setMissing(found ? 0 : count)
  }

  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="mb-6 text-2xl font-semibold">Friday, 8 pm</h1>
      <form className="mb-6 flex items-end gap-2" onSubmit={find}>
        <label className="flex flex-col text-sm">
          How many?
          <input name="count" type="number" min="1" max={MOST} defaultValue="2" className="w-20 rounded-lg border border-gray-400 px-3 py-1 text-base" />
        </label>
        <button className="rounded-lg border border-gray-400 px-3 py-1">Find seats</button>
      </form>
      <div className="space-y-1">
        {hall.map(({ row, seats }) => (
          <div key={row.name} className="grid grid-flow-col justify-start gap-1" style={{ gridTemplateColumns: `repeat(${row.seats.length}, 1.75rem)` }}>
            {seats.map(({ id, place, number }) => (
              <span key={id} style={{ gridColumn: place + 1 }}>
                <SeatButton
                  id={id}
                  row={row.name}
                  number={number}
                  chosen={isChosen(id)}
                  disabled={row.seats[place] === 'x' || (full && !isChosen(id))}
                  onToggle={toggle}
                />
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="mt-6 space-y-1">
        {mine.length ? (
          <>
            <p>{`Your seats: ${mine.map(nameOf).join(', ')}`}</p>
            <p>{`Total: ${rupees(mine.reduce((sum, { row }) => sum + row.price, 0))}`}</p>
          </>
        ) : <p>Choose your seats</p>}
        {lonely.map((seat) => <p key={seat.id} role="alert" className="text-red-700">{`${nameOf(seat)} would stay alone`}</p>)}
        {missing > 0 && <p role="alert" className="text-red-700">{`No ${missing} seats next to each other`}</p>}
        <button className="mt-3 rounded-lg bg-gray-900 px-4 py-2 text-white disabled:opacity-40" disabled={!mine.length || !!lonely.length} onClick={() => setBooked(true)}>Book</button>
        {booked && <p>Enjoy the film</p>}
      </div>
    </main>
  )
}
