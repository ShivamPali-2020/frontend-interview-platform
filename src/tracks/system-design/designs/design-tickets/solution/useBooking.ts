import { useEffect, useState } from 'react'
import { hold, loadSeats, newKey, pay, release, Taken, WAIT, type Result, type Seat } from './api'
import { useSecondsUntil } from './useSecondsUntil'

/** `endsAt` is a moment on the clock of this phone. */
type Mine = { id: string; seat: string; endsAt: number }
type Busy = 'Asking…' | 'Paying…' | 'We do not know yet…'

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** The same key again and again, until somebody knows what has happened. */
async function payUntilAnswer(id: string, onSilence: () => void): Promise<Result> {
  const key = newKey()
  let result: Result | undefined
  while (!result) {
    try {
      result = await pay(id, key)
    } catch {
      onSilence()
      await sleep(WAIT)
    }
  }
  return result
}

export function useBooking() {
  const [seats, setSeats] = useState<Seat[]>([])
  const [mine, setMine] = useState<Mine>()
  const [busy, setBusy] = useState<Busy>()
  const [alert, setAlert] = useState<string>()
  const [paid, setPaid] = useState<string>()
  const left = useSecondsUntil(mine?.endsAt)

  const refresh = () => void loadSeats().then(setSeats)
  useEffect(refresh, [])

  function lose(message: string) {
    setMine(undefined)
    setAlert(message)
    refresh()
  }
  // While a payment is on its way, only its answer decides.
  const isOver = left === 0 && (!busy || busy === 'Asking…')
  useEffect(() => {
    if (isOver) lose('Your time is over')
  }, [isOver])

  return {
    seats, mine, left, busy, alert, paid,
    async choose(seat: string) {
      if (seat === mine?.seat) return
      setAlert(undefined)
      setBusy('Asking…')
      try {
        const { id, until, now } = await hold(seat)
        setMine({ id, seat, endsAt: Date.now() + until - now })
        if (mine) void release(mine.id)
      } catch (error) {
        if (error instanceof Taken) setAlert('Somebody was faster')
      }
      setBusy(undefined)
      refresh()
    },
    async giveBack() {
      if (!mine) return
      setMine(undefined)
      await release(mine.id)
      refresh()
    },
    async pay() {
      if (!mine) return
      setAlert(undefined)
      setBusy('Paying…')
      const result = await payUntilAnswer(mine.id, () => setBusy('We do not know yet…'))
      setBusy(undefined)
      if (result === 'refused') return setAlert('The payment was refused')
      if (result === 'expired') return lose('Your time is over. You have not paid.')
      setMine(undefined)
      setPaid(mine.seat)
      refresh()
    },
  }
}
