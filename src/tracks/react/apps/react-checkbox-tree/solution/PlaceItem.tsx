import type { Place } from './data'
import { doorsOf } from './places'

export type Card = {
  isOpen: (doorId: string) => boolean
  change: (doors: Place[], open: boolean) => void
  isShown: (groupId: string) => boolean
  toggleShown: (groupId: string) => void
}

export function PlaceItem({ place, card }: { place: Place; card: Card }) {
  const doors = doorsOf(place)
  const open = doors.filter((door) => card.isOpen(door.id))
  const changeable = doors.filter((door) => !door.fixed)
  const all = doors.length > 0 && open.length === doors.length
  const shown = card.isShown(place.id)

  return (
    <li>
      <div className="flex items-center gap-2 py-1">
        {place.children && (
          <button className="w-6" aria-expanded={shown} aria-label={`Show ${place.name}`} onClick={() => card.toggleShown(place.id)}>
            {shown ? '▾' : '▸'}
          </button>
        )}
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={all}
            // There is no attribute for it, only this property.
            ref={(box) => { if (box) box.indeterminate = open.length > 0 && !all }}
            disabled={!changeable.length}
            onChange={() => card.change(changeable, changeable.some((door) => !card.isOpen(door.id)))}
          />
          {place.name}
        </label>
      </div>
      {place.children && shown && (
        <ul className="ml-8">{place.children.map((child) => <PlaceItem key={child.id} place={child} card={card} />)}</ul>
      )}
    </li>
  )
}
