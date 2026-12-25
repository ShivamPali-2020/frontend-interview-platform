import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { book } from './api'
import { nameOf, takenNights, TODAY } from './data'
import { addDays, addMonths, daysBetween, firstOf, weekday, weeksOf } from './days'

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

type Stay = { arrival?: string; departure?: string }

export function Calendar() {
  const [taken, setTaken] = useState<ReadonlySet<string>>(new Set(takenNights))
  // The day with the focus. The month on the screen follows from it.
  const [active, setActive] = useState(TODAY)
  const [{ arrival, departure }, setStay] = useState<Stay>({})
  const [note, setNote] = useState<'booked' | 'late' | null>(null)
  const activeButton = useRef<HTMLButtonElement>(null)
  const moved = useRef(false)

  // The button may belong to another month, so it exists only after drawing.
  useLayoutEffect(() => {
    if (moved.current) activeButton.current?.focus()
    moved.current = false
  }, [active])

  const allFree = (from: string, to: string) => daysBetween(from, to).every((night) => night >= TODAY && !taken.has(night))
  const choosesDeparture = !!arrival && !departure

  function canChoose(day: string) {
    if (choosesDeparture && day > arrival) return allFree(arrival, day)
    return allFree(day, addDays(day, 1))
  }

  function choose(day: string) {
    setActive(day)
    if (!canChoose(day)) return
    setNote(null)
    setStay(choosesDeparture && day > arrival ? { arrival, departure: day } : { arrival: day })
  }

  function showMonth(count: number) {
    const first = addMonths(firstOf(active), count)
    setActive(first < TODAY ? TODAY : first)
  }

  function onKeyDown(event: KeyboardEvent) {
    const targets: Record<string, string> = {
      ArrowLeft: addDays(active, -1),
      ArrowRight: addDays(active, 1),
      ArrowUp: addDays(active, -7),
      ArrowDown: addDays(active, 7),
      Home: addDays(active, -weekday(active)),
      End: addDays(active, 6 - weekday(active)),
      PageUp: addMonths(active, -1),
      PageDown: addMonths(active, 1),
    }
    const target = targets[event.key]
    if (!target) return
    event.preventDefault()
    if (target < TODAY || target === active) return
    moved.current = true
    setActive(target)
  }

  async function send() {
    if (!arrival || !departure) return
    try {
      await book(arrival, departure)
      setNote('booked')
    } catch (error) {
      const { nights = [] } = error as { nights?: string[] }
      setTaken((before) => new Set([...before, ...nights]))
      setStay({})
      setNote('late')
    }
  }

  const month = nameOf(active).replace(/^\d+ /, '')
  const nights = arrival && departure ? daysBetween(arrival, departure).length : 0
  const status = note === 'booked' ? 'The house is yours'
    : nights ? `${nameOf(arrival!)} to ${nameOf(departure!)}, ${nights} ${nights === 1 ? 'night' : 'nights'}`
    : arrival ? 'Choose the day you leave'
    : 'Choose the day you arrive'

  return (
    <section>
      <div className="mb-3 flex items-center gap-2">
        <h2 className="flex-1 font-semibold">{month}</h2>
        <button className="rounded border border-gray-400 px-2 disabled:opacity-40" aria-label="Previous month" disabled={firstOf(active) <= TODAY} onClick={() => showMonth(-1)}>‹</button>
        <button className="rounded border border-gray-400 px-2" aria-label="Next month" onClick={() => showMonth(1)}>›</button>
      </div>
      <div role="grid" aria-label={month} onKeyDown={onKeyDown}>
        <div role="row" className="grid grid-cols-7 text-center text-sm text-gray-500">
          {WEEKDAYS.map((name) => <span key={name} role="columnheader">{name}</span>)}
        </div>
        {weeksOf(active).map((week, i) => (
          <div key={i} role="row" className="grid grid-cols-7">
            {week.map((day, j) => (
              <span key={j} role="gridcell">
                {day && (
                  <button
                    ref={day === active ? activeButton : undefined}
                    aria-label={nameOf(day)}
                    aria-pressed={!!arrival && day >= arrival && day <= (departure ?? arrival)}
                    aria-disabled={!canChoose(day)}
                    tabIndex={day === active ? 0 : -1}
                    className="h-10 w-full rounded-lg aria-disabled:text-gray-400 aria-disabled:line-through aria-pressed:bg-blue-600 aria-pressed:text-white aria-pressed:no-underline"
                    onClick={() => choose(day)}
                  >
                    {Number(day.slice(8))}
                  </button>
                )}
              </span>
            ))}
          </div>
        ))}
      </div>
      <p role="status" className="my-4">{status}</p>
      {note === 'late' && <p role="alert" className="mb-4 text-red-700">Somebody was faster</p>}
      <button className="rounded-lg bg-gray-900 px-4 py-2 text-white disabled:opacity-40" disabled={!nights || note === 'booked'} onClick={send}>Book</button>
    </section>
  )
}
