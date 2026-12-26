import { useEffect, useRef, useState } from 'react'
import { send, UNDO_MS, type Customer } from './server'

/** Sends an answer after a short time, so that one can still take it back. */
export function useAnswer(customer: Customer, onSent: (customer: Customer, text: string) => void) {
  const [waiting, setWaiting] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  // A timer keeps old values. So it looks here, where the newest one is.
  const latest = useRef(customer)
  useEffect(() => {
    latest.current = customer
  }, [customer])

  function answer(text: string) {
    setWaiting(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(async () => {
      setWaiting(false)
      const to = latest.current
      await send(to.id, text)
      onSent(to, text)
    }, UNDO_MS)
  }

  function takeBack() {
    clearTimeout(timer.current)
    setWaiting(false)
  }

  return { waiting, answer, takeBack }
}
