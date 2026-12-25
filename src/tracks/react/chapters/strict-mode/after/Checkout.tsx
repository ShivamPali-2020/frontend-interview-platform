import { useEffect, useState } from 'react'
import { everySecond } from './clock'

type Order = { lunches: number; extras: string[] }

export function Checkout() {
  const [order, setOrder] = useState<Order>({ lunches: 1, extras: ['Spoon', 'Napkin'] })
  return (
    <>
      <header>
        <h1>Your order</h1>
        <Countdown />
      </header>
      <Bill order={order} />
      <button onClick={() => setOrder({ ...order, lunches: order.lunches + 1 })}>One more lunch</button>
    </>
  )
}

function Bill({ order }: { order: Order }) {
  const extras = [...order.extras, 'Free pickle']
  return (
    <ul>
      <li>{order.lunches} × Rajma chawal <b>₹{order.lunches * 120}</b></li>
      {extras.map((extra, i) => <li key={i}>{extra}</li>)}
    </ul>
  )
}

function Countdown() {
  const [left, setLeft] = useState(15 * 60)

  useEffect(() => {
    return everySecond(() => setLeft((s) => s - 1))
  }, [])

  return <p>Order within <b role="timer">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</b></p>
}
