import type { ReactNode } from 'react'
import type { usePart } from './usePart'

type PartProps<T> = {
  name: string
  part: ReturnType<typeof usePart<T>>
  /** What stands there after a failure, if that is no reason for an alert. */
  otherwise?: ReactNode
  children: (data: T) => ReactNode
}

/** It keeps its place from the first moment, and its trouble to itself. */
export function Part<T>({ name, part, otherwise, children }: PartProps<T>) {
  return (
    <section aria-label={name} aria-busy={part.state === 'waiting' || undefined} className="min-h-16">
      {part.state === 'waiting' && <div className="h-6 w-2/3 animate-pulse rounded bg-gray-200" />}
      {part.state === 'ready' && children(part.data)}
      {part.state === 'failed' && (otherwise ?? (
        <p role="alert" className="flex items-center gap-3">
          Not available
          <button className="rounded-full border px-3 py-1 text-sm" onClick={part.again}>Try again</button>
        </p>
      ))}
    </section>
  )
}
