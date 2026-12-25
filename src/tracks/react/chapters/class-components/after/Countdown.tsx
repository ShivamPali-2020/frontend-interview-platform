import { useEffect, useState } from 'react'
import { watch } from './kitchens'

export function Countdown({ city }: { city: string }) {
  const [left, setLeft] = useState<number>()

  useEffect(() => watch(city, setLeft), [city])

  return (
    <p>
      {city}: <b role="timer">{left === undefined ? '…' : `${Math.ceil(left / 60)} minutes left`}</b>
    </p>
  )
}
