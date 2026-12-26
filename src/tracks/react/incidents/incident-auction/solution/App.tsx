import { restart, STEP } from './auction'
import { useAuction } from './useAuction'

const rupees = (price: number) => `₹ ${price.toLocaleString('en-IN')}`

export default function App() {
  const { auction, offer } = useAuction()

  return (
    <main className="mx-auto max-w-md space-y-5 p-5 text-slate-900">
      <h1 className="text-2xl font-bold">A cricket bat, signed in 1983</h1>
      {auction ? (
        <>
          <div className="rounded-2xl bg-amber-100 p-5 text-amber-950">
            <p role="status" className="text-4xl font-extrabold tabular-nums">{rupees(auction.price)}</p>
            <p>Highest offer: {auction.bidder}</p>
          </div>
          <button onClick={() => offer(auction.price + STEP)} className="w-full rounded-full bg-slate-900 px-5 py-3 font-semibold text-white">
            Offer {rupees(auction.price + STEP)}
          </button>
        </>
      ) : <p>One moment …</p>}
      <button onClick={restart} className="text-sm text-slate-600 underline">For us: start the server again</button>
    </main>
  )
}
