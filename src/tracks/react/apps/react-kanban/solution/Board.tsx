import { useLayoutEffect, useRef, useState, type DragEvent, type KeyboardEvent } from 'react'
import { moveCard } from './api'
import { cards as initialCards, COLUMNS, type Card } from './data'
import { cardsIn, placeOf, put, type Place } from './place'

export function Board() {
  const [cards, setCards] = useState(initialCards)
  const [saving, setSaving] = useState<ReadonlySet<string>>(new Set())
  const [failed, setFailed] = useState<Card | null>(null)
  // A card in the hand of the keyboard. The board that you see is calculated from it.
  const [carried, setCarried] = useState<{ id: string; place: Place } | null>(null)
  const [message, setMessage] = useState('')
  const dragged = useRef<string | null>(null)
  const carriedElement = useRef<HTMLLIElement>(null)

  const shown = carried ? put(cards, carried.id, carried.place) : cards

  // In another column, React creates a new element, and the focus is gone.
  useLayoutEffect(() => carriedElement.current?.focus(), [carried])

  async function move(id: string, to: Place) {
    const from = placeOf(cards, id)
    if (from.column === to.column && from.index === to.index) return
    const isSaving = (on: boolean) => setSaving((before) => {
      const next = new Set(before)
      on ? next.add(id) : next.delete(id)
      return next
    })
    setCards(put(cards, id, to))
    setFailed(null)
    isSaving(true)
    try {
      await moveCard(id, to.column, to.index)
    } catch {
      // Not the whole board: only this card goes back.
      setCards((now) => put(now, id, from))
      setFailed(cards.find((card) => card.id === id)!)
    }
    isSaving(false)
  }

  function drop(event: DragEvent, column: string, before?: Card) {
    event.preventDefault()
    // The column hears about the drop as well. By then, the hand is empty.
    const id = dragged.current
    dragged.current = null
    if (!id || before?.id === id) return
    const others = cardsIn(cards, column).filter((card) => card.id !== id)
    void move(id, { column, index: before ? others.findIndex((card) => card.id === before.id) : others.length })
  }

  function onKeyDown(event: KeyboardEvent, card: Card) {
    if (!carried) {
      if (event.key !== ' ' || saving.has(card.id)) return
      setCarried({ id: card.id, place: placeOf(cards, card.id) })
      setMessage(`${card.title} picked up`)
      return event.preventDefault()
    }

    const { id, place: { column, index } } = carried
    const count = (name: string) => cardsIn(cards, name).filter((other) => other.id !== id).length
    const go = (place: Place) => {
      setCarried({ id, place })
      setMessage(`${card.title}: ${place.column}, ${place.index + 1} of ${count(place.column) + 1}`)
    }
    const goSideways = (step: number) => {
      const next = COLUMNS[COLUMNS.indexOf(column) + step]
      if (next) go({ column: next, index: Math.min(index, count(next)) })
    }

    if (event.key === 'ArrowUp' && index > 0) go({ column, index: index - 1 })
    else if (event.key === 'ArrowDown' && index < count(column)) go({ column, index: index + 1 })
    else if (event.key === 'ArrowLeft') goSideways(-1)
    else if (event.key === 'ArrowRight') goSideways(1)
    else if (event.key === ' ') {
      setCarried(null)
      setMessage(`${card.title} put down`)
      void move(id, carried.place)
    } else if (event.key === 'Escape') {
      setCarried(null)
      setMessage(`${card.title} is back`)
    } else if (!event.key.startsWith('Arrow')) return
    event.preventDefault()
  }

  // The last carried card keeps the reference for one more drawing, so that the focus survives the end as well.
  const [lastCarried, setLastCarried] = useState<string | null>(null)
  if (carried && carried.id !== lastCarried) setLastCarried(carried.id)

  return (
    <>
      <div className="grid grid-cols-3 gap-4">
        {COLUMNS.map((column) => (
          <section key={column} className="rounded-xl bg-gray-100 p-3" onDragOver={(event) => event.preventDefault()} onDrop={(event) => drop(event, column)}>
            <h2 className="mb-3 font-semibold">{column}</h2>
            <ul aria-label={column} className="min-h-40 space-y-2">
              {cardsIn(shown, column).map((card) => {
                const busy = saving.has(card.id)
                return (
                  <li
                    key={card.id}
                    ref={card.id === lastCarried ? carriedElement : undefined}
                    tabIndex={0}
                    draggable={!busy}
                    aria-busy={busy}
                    aria-grabbed={carried?.id === card.id}
                    className="cursor-grab rounded-lg bg-white p-3 shadow-sm aria-busy:opacity-50 aria-grabbed:ring-2 aria-grabbed:ring-blue-600"
                    onDragStart={() => void (dragged.current = busy ? null : card.id)}
                    onDrop={(event) => drop(event, column, card)}
                    onKeyDown={(event) => onKeyDown(event, card)}
                  >
                    {card.title}
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>
      <p role="status" className="mt-4 text-sm text-gray-600">{message}</p>
      {failed && <p role="alert" className="mt-2 text-red-700">{`Could not move ${failed.title}`}</p>}
    </>
  )
}
