import { Fragment } from 'react'

export const DIGITS = 6
/** On a bar, the heaviest plates are next to the grip. */
const HEIGHTS = [44, 52, 60, 60, 52, 44]

/** The code from an email, as plates on a bar. The real field lies on top of them, so typing, pasting and the suggestion of a phone work as always. */
export function CodeField({ value, onChange, state }: { value: string; onChange: (value: string) => void; state?: 'busy' | 'wrong' | 'right' }) {
  return (
    <div data-state={state} className="code relative w-full max-w-80">
      <input aria-label="The code from the email" inputMode="numeric" autoComplete="one-time-code" autoFocus readOnly={state === 'busy' || state === 'right'} value={value} onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, DIGITS))} className="peer absolute inset-0 z-1 size-full bg-transparent text-base text-transparent caret-transparent outline-none selection:bg-transparent" />
      <div aria-hidden className="relative flex h-17 items-center gap-[3px] px-3.5 before:absolute before:inset-x-0 before:h-3 before:rounded-sm before:border-[1.5px] before:border-edge before:bg-line peer-focus:[&>[data-next]]:border-solid peer-focus:[&>[data-next]]:border-accent peer-focus:[&>[data-next]]:bg-panel">
        {HEIGHTS.map((height, i) => (
          <Fragment key={i}>
            {i === DIGITS / 2 && <i className="grip relative h-3 min-w-6 flex-1 border-y-[1.5px] border-edge" />}
            <span style={{ height }} data-next={i === value.length || undefined} className={`relative grid w-9 min-w-0 place-items-center rounded-[10px] border-[1.5px] font-mono text-2xl font-bold ${value[i] ? 'dropped border-edge bg-ink text-canvas' : 'border-dashed border-edge bg-raised'}`}>{value[i]}</span>
          </Fragment>
        ))}
      </div>
    </div>
  )
}
