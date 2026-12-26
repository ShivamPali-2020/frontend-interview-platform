import { useState } from 'react'
import { send, UNDO_MS, type Customer } from './server'

export type Waiting = { to: Customer; text: string; timer: ReturnType<typeof setTimeout> }

/** Sends every answer after a short time, so that one can still take it back. */
export function useAnswers(onSent: (customer: Customer, text: string) => void) {
  const [waiting, setWaiting] = useState<Waiting[]>([])
  const remove = (timer: Waiting['timer']) => setWaiting((all) => all.filter((answer) => answer.timer !== timer))

  /** `to` is the customer at the moment of the click. What is open later does not matter. */
  function answer(to: Customer, text: string) {
    const timer = setTimeout(async () => {
      remove(timer)
      await send(to.id, text)
      onSent(to, text)
    }, UNDO_MS)
    setWaiting((all) => [...all, { to, text, timer }])
  }

  function takeBack({ timer }: Waiting) {
    clearTimeout(timer)
    remove(timer)
  }

  return { waiting, answer, takeBack }
}
