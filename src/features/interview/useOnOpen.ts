import { useEffect } from 'react'

/** Runs once when the page opens. In development React mounts twice, and a second question would cost money. */
export function useOnOpen(start: () => void) {
  useEffect(() => {
    const timer = setTimeout(start)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}
