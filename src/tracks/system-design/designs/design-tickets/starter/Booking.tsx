import { useEffect, useState } from 'react'
import { hold, loadSeats, type Seat } from './api'

export function Booking() {
  const [seats, setSeats] = useState<Seat[]>([])
  const [mine, setMine] = useState<string>()
  const [left, setLeft] = useState(45)
  useEffect(() => void loadSeats().then(setSeats), [])

  // TODO: it counts its own ticks, and it believes in a seat before the server has answered.
  useEffect(() => {
    if (!mine) return
    const timer = setInterval(() => setLeft((left) => left - 1), 1000)
    return () => clearInterval(timer)
  }, [mine])

  function choose(seat: string) {
    void hold(seat)
    setMine(seat)
    setLeft(45)
  }

  return (
    <>
      <div role="group" aria-label="Seats" className="grid grid-cols-6 gap-2">
        {seats.map(({ id, isFree }) => (
          <button key={id} disabled={!isFree} aria-pressed={id === mine} onClick={() => choose(id)} className="rounded-lg border border-gray-400 py-2 disabled:bg-gray-200 disabled:text-gray-500 aria-pressed:bg-black aria-pressed:text-white">{id}</button>
        ))}
      </div>
      {mine && (
        <div className="mt-6 flex items-center gap-4">
          <p className="text-lg">Your seat: <b>{mine}</b></p>
          <span role="timer" className="text-2xl font-semibold tabular-nums">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>
          <button onClick={() => setMine(undefined)} className="rounded-full border border-gray-400 px-4 py-1.5">Give it back</button>
        </div>
      )}
    </>
  )
}
