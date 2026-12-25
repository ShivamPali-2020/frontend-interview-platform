import { useState } from 'react'

/** A value that remembers how it was before, and what was taken back. */
export function useHistory<T>(first: T) {
  const [{ past, now, future }, setHistory] = useState<{ past: T[]; now: T; future: T[] }>({ past: [], now: first, future: [] })
  return {
    now,
    change: (next: T) => setHistory({ past: [...past, now], now: next, future: [] }),
    undo: () => past.length > 0 && setHistory({ past: past.slice(0, -1), now: past.at(-1)!, future: [now, ...future] }),
    redo: () => future.length > 0 && setHistory({ past: [...past, now], now: future[0]!, future: future.slice(1) }),
  }
}
