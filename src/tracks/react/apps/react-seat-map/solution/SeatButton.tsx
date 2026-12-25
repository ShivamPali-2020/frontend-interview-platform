import { memo } from 'react'
import { labelOf } from './data'

type Props = { id: string; row: string; number: number; chosen: boolean; disabled: boolean; onToggle: (id: string) => void }

/** Drawn again only if one of its props changes. That is why `onToggle` is the same function for all seats. */
export const SeatButton = memo(function SeatButton({ id, row, number, chosen, disabled, onToggle }: Props) {
  return (
    <button
      aria-pressed={chosen}
      disabled={disabled}
      className="h-7 w-7 rounded-t-lg border border-gray-400 text-[11px] disabled:bg-gray-200 disabled:text-gray-400 aria-pressed:bg-blue-600 aria-pressed:text-white"
      onClick={() => onToggle(id)}
    >
      {labelOf(row, number)}
    </button>
  )
})
