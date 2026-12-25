import { useState } from 'react'
import { useRider } from './useRider'

export default function App() {
  const [order, setOrder] = useState(7)
  return (
    <>
      <h1>Where is my lunch?</h1>
      <div className="row">
        {[7, 8].map((n) => <button key={n} className="quiet" aria-pressed={n === order} onClick={() => setOrder(n)}>Order {n}</button>)}
      </div>
      {/* Another order has another rider, so it is another component. Nothing of the old one stays. */}
      <Rider key={order} order={order} />
    </>
  )
}

function Rider({ order }: { order: number }) {
  const place = useRider(order)
  return (
    <div className="card" style={{ marginTop: 12 }}>
      <p role="status">{place ? `The rider has come ${place.metres} metres.` : 'We are looking for the rider…'}</p>
      <div style={{ borderBottom: '3px dashed #e8dccb', paddingRight: 30 }}>
        <span style={{ display: 'inline-block', fontSize: 26, position: 'relative', left: `${(place?.metres ?? 0) / 12}%`, transform: 'scaleX(-1)', transition: 'left 0.4s' }}>🛵</span>
      </div>
    </div>
  )
}
