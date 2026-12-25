import { useBooking } from './useBooking'

const show = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

export function Booking() {
  const { seats, mine, left, busy, alert, paid, choose, giveBack, pay } = useBooking()
  return (
    <>
      <div role="group" aria-label="Seats" className="grid grid-cols-6 gap-2">
        {seats.map(({ id, isFree }) => {
          const isMine = id === mine?.seat
          return <button key={id} disabled={!!busy || (!isFree && !isMine)} aria-pressed={isMine} onClick={() => choose(id)} className="rounded-lg border border-gray-400 py-2 disabled:bg-gray-200 disabled:text-gray-500 aria-pressed:bg-black aria-pressed:text-white">{id}</button>
        })}
      </div>
      {mine && (
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <p className="text-lg">Your seat: <b>{mine.seat}</b></p>
          <span role="timer" className="text-2xl font-semibold tabular-nums">{show(left!)}</span>
          <button disabled={!!busy} onClick={pay} className="rounded-full bg-black px-4 py-1.5 text-white disabled:opacity-40">Pay</button>
          <button disabled={!!busy} onClick={giveBack} className="rounded-full border border-gray-400 px-4 py-1.5 disabled:opacity-40">Give it back</button>
        </div>
      )}
      {alert && <p role="alert" className="mt-4 text-red-700">{alert}</p>}
      <p role="status" className="mt-4 text-gray-600">{busy ?? (paid && `${paid} is paid`)}</p>
    </>
  )
}
