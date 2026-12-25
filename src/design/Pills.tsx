import { motion } from 'motion/react'
import { useId } from 'react'

type PillsProps<T extends string | number> = {
  label: string
  options: readonly T[]
  value: T
  onChange: (option: T) => void
  /** What a pill says, if that is not its name. */
  show?: (option: T) => string
  /** Why you cannot choose it now. */
  locked?: (option: T) => string | undefined
  className?: string
}

/** One choice out of a few. The dark part glides to it. */
export function Pills<T extends string | number>({ label, options, value, onChange, show = String, locked, className = '' }: PillsProps<T>) {
  const id = useId()
  return (
    <div role="group" aria-label={label} className={`flex items-center gap-1 text-sm font-semibold ${className}`}>
      {options.map((option) => (
        <button
          key={option}
          aria-pressed={option === value}
          disabled={!!locked?.(option)}
          title={locked?.(option)}
          onClick={() => onChange(option)}
          className="relative rounded-full px-3.5 py-1.5 whitespace-nowrap text-muted transition-colors not-aria-pressed:enabled:hover:text-ink disabled:opacity-40 aria-pressed:text-canvas"
        >
          {option === value && <motion.span layoutId={id} className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
          <span className="relative">{show(option)}</span>
        </button>
      ))}
    </div>
  )
}
