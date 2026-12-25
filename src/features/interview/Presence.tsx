import { motion } from 'motion/react'

export type State = 'Thinking' | 'Speaking' | 'Listening' | 'Your turn'

const BARS = [0.4, 0.7, 1, 0.6, 0.9, 0.5, 0.75, 0.45]

/** Shows whose turn it is. The word next to the bars says the same, unless they are only decoration. */
export function Presence({ state, big, silent }: { state: State; big?: boolean; silent?: boolean }) {
  const moves = (size: number) =>
    state === 'Speaking' ? [0.15, size, 0.3, size * 0.8, 0.15]
    : state === 'Listening' ? [0.12, size * 0.45, 0.12]
    : state === 'Thinking' ? [0.12, 0.35, 0.12]
    : 0.12
  return (
    <p role={silent ? undefined : 'status'} className="flex items-center gap-4 text-sm font-semibold text-muted">
      <span aria-hidden className={`flex items-center ${big ? 'h-20 gap-2' : 'h-9 gap-1'}`}>
        {BARS.map((size, i) => (
          <motion.span
            key={`${state}${i}`}
            className={`h-full rounded-full ${big ? 'w-2' : 'w-1'} ${state === 'Listening' ? 'bg-accent' : 'bg-interviewer'}`}
            initial={{ scaleY: 0.12 }}
            animate={{ scaleY: moves(size) }}
            transition={state === 'Your turn' ? { duration: 0.3 } : { duration: state === 'Speaking' ? 1.1 : 1.8, repeat: Infinity, delay: i * (state === 'Thinking' ? 0.14 : 0.09), ease: 'easeInOut' }}
          />
        ))}
      </span>
      {!silent && state}
    </p>
  )
}
