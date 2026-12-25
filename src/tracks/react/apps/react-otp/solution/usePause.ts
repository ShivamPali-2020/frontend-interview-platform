import { useEffect, useState } from 'react'
import { PAUSE } from './api'

/** Counts the seconds down. It compares with the clock, because a timer in a sleeping tab is late. */
export function usePause() {
  const [until, setUntil] = useState(0)
  const [now, setNow] = useState(0)
  const left = Math.max(0, Math.ceil((until - now) / 1000))

  useEffect(() => {
    if (!left) return
    const timer = setInterval(() => setNow(Date.now()), 200)
    return () => clearInterval(timer)
  }, [left])

  return {
    left,
    start() {
      setNow(Date.now())
      setUntil(Date.now() + PAUSE * 1000)
    },
  }
}
