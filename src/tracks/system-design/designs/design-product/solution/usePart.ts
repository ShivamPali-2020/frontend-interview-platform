import { useEffect, useEffectEvent, useState } from 'react'

type Result<T> = { state: 'waiting' } | { state: 'ready'; data: T } | { state: 'failed' }

/**
 * One part of a page: its question, and what came of it.
 * It asks as soon as it has its turn (`when`), and gives up after `within` milliseconds.
 */
export function usePart<T>(ask: () => Promise<T>, { when = true, within = Infinity } = {}) {
  const [result, setResult] = useState<Result<T>>({ state: 'waiting' })
  // It stays true while somebody tries again, so that nothing that waited for this part starts anew.
  const [settled, setSettled] = useState(false)
  const [tries, setTries] = useState(0)
  const send = useEffectEvent(ask)

  useEffect(() => {
    if (!when) return
    let timer: ReturnType<typeof setTimeout> | undefined
    let open = true
    function close(next: Result<T>) {
      if (!open) return
      open = false
      clearTimeout(timer)
      setResult(next)
      setSettled(true)
    }
    if (within < Infinity) timer = setTimeout(() => close({ state: 'failed' }), within)
    send().then((data) => close({ state: 'ready', data }), () => close({ state: 'failed' }))
    return () => {
      open = false
      clearTimeout(timer)
    }
  }, [when, within, tries])

  function again() {
    setResult({ state: 'waiting' })
    setTries((n) => n + 1)
  }
  return { ...result, settled, again }
}
