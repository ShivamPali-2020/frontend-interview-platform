import { Suspense, use } from 'react'
import { getDishes, getOffers, getReviews } from './api'

export default function App() {
  return (
    <>
      <h1>Dabba</h1>
      <Suspense fallback={<MenuSkeleton />}>
        <Offers />
        <Dishes />
      </Suspense>
      <Suspense fallback={<p>Loading reviews…</p>}>
        <Reviews />
      </Suspense>
    </>
  )
}

function MenuSkeleton() {
  return (
    <div role="status" aria-label="Loading the menu">
      {[1, 2, 3, 4].map((i) => <div key={i} className="skeleton" />)}
    </div>
  )
}

function Offers() {
  const offers = use(getOffers())
  return <div className="grid">{offers.map((offer) => <p key={offer} className="ok">{offer}</p>)}</div>
}

function Dishes() {
  const dishes = use(getDishes())
  return (
    <>
      <h2>Today</h2>
      <ul>{dishes.map((dish) => <li key={dish}><h3>{dish}</h3> <button>Order</button></li>)}</ul>
    </>
  )
}

function Reviews() {
  const reviews = use(getReviews())
  return (
    <>
      <h2>Reviews</h2>
      {reviews.map((review) => <p key={review}>{review}</p>)}
    </>
  )
}
