import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useParcels } from './ParcelsProvider'
import { HEIGHT, ROW } from './settings'

/** So many rows more, above and below, so that nobody sees an empty place while scrolling. */
const MORE = 5
const LOAD_AT = 10

export function ParcelList({ onOpen }: { onOpen: (id: string) => void }) {
  const { parcels, status, hasMore, loadMore, checked, toggle, unseen, seeAll, scrollTop: saved } = useParcels()
  const [scrollTop, setScrollTop] = useState(saved.current)
  const list = useRef<HTMLUListElement>(null)
  const newestId = useRef(parcels[0]?.id)

  function moveTo(top: number) {
    list.current!.scrollTop = top
    saved.current = top
    setScrollTop(top)
    if (top < ROW) seeAll()
  }

  // Back from a single parcel: to the old place, before anybody sees the list.
  useLayoutEffect(() => {
    list.current!.scrollTop = saved.current
  }, [saved])

  // New parcels at the top push everything down. The list follows by the same height.
  useLayoutEffect(() => {
    const added = newestId.current ? parcels.findIndex(({ id }) => id === newestId.current) : 0
    newestId.current = parcels[0]?.id
    if (added > 0) moveTo(saved.current < ROW ? 0 : saved.current + added * ROW)
  }, [parcels])

  const first = Math.floor(scrollTop / ROW)
  const last = Math.ceil((scrollTop + HEIGHT) / ROW)
  const from = Math.max(0, first - MORE)
  const left = parcels.length - last

  useEffect(() => {
    if (left < LOAD_AT && status === 'ready') void loadMore()
  })

  return (
    <>
      {unseen > 0 && scrollTop >= ROW && (
        <button className="mb-3 rounded-full bg-blue-600 px-4 py-1 text-white" onClick={() => moveTo(0)}>
          {`${unseen} new ${unseen === 1 ? 'parcel' : 'parcels'}`}
        </button>
      )}
      <ul
        ref={list}
        role="list"
        aria-label="Parcels"
        // The browser has its own idea of keeping the place. Two of them would add up.
        className="overflow-y-auto rounded-lg border border-gray-300 [overflow-anchor:none]"
        style={{ height: HEIGHT }}
        onScroll={(event) => moveTo(event.currentTarget.scrollTop)}
      >
        <div data-testid="all" role="presentation" className="relative" style={{ height: parcels.length * ROW }}>
          {parcels.slice(from, last + MORE).map(({ id, city }, i) => (
            <li
              key={id}
              aria-posinset={from + i + 1}
              aria-setsize={hasMore ? -1 : parcels.length}
              className="absolute inset-x-0 flex items-center gap-3 border-b border-gray-200 px-4"
              style={{ height: ROW, top: (from + i) * ROW }}
            >
              <input type="checkbox" aria-label={`Checked ${id}`} checked={checked.has(id)} onChange={() => toggle(id)} />
              <span className="flex-1">{id} {city}</span>
              <button className="rounded border border-gray-400 px-2 text-sm" aria-label={`Open ${id}`} onClick={() => onOpen(id)}>Open</button>
            </li>
          ))}
        </div>
      </ul>
      <p role="status" className="mt-3 text-gray-600">
        {status === 'loading' && 'Loading…'}
        {!hasMore && 'That is all'}
      </p>
      {status === 'failed' && (
        <p className="flex items-center gap-3">
          <span role="alert" className="text-red-700">Could not load parcels</span>
          <button className="rounded border border-gray-400 px-3 py-1" onClick={() => void loadMore()}>Try again</button>
        </p>
      )}
    </>
  )
}
