import { useSyncExternalStore } from 'react'

/** Asks for a look at the clock a few times in a second, and when the page wakes up. */
function watch(look: () => void) {
  const timer = setInterval(look, 200)
  document.addEventListener('visibilitychange', look)
  return () => {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', look)
  }
}

/** Whole seconds until a moment. It never counts, it only looks at the clock. So it is also right after a sleep. */
export const useSecondsUntil = (moment?: number) =>
  useSyncExternalStore(watch, () => (moment === undefined ? undefined : Math.max(0, Math.ceil((moment - Date.now()) / 1000))))
