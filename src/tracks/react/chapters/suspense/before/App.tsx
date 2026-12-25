import { useEffect, useState } from 'react'
import { getDishes, getOffers, getReviews } from './api'

export default function App() {
  return (
    <>
      <h1>Dabba</h1>
      <Offers />
      <Dishes />
      <Reviews />
    </>
  )
}

function Offers() {
  const [offers, setOffers] = useState<string[]>()
  useEffect(() => void getOffers().then(setOffers), [])
  if (!offers) return <p>Loading offers…</p>
  return <div className="grid">{offers.map((offer) => <p key={offer} className="ok">{offer}</p>)}</div>
}

function Dishes() {
  const [dishes, setDishes] = useState<string[]>()
  useEffect(() => void getDishes().then(setDishes), [])
  if (!dishes) return <p>Loading dishes…</p>
  return (
    <>
      <h2>Today</h2>
      <ul>{dishes.map((dish) => <li key={dish}><h3>{dish}</h3> <button>Order</button></li>)}</ul>
    </>
  )
}

function Reviews() {
  const [reviews, setReviews] = useState<string[]>()
  useEffect(() => void getReviews().then(setReviews), [])
  if (!reviews) return <p>Loading reviews…</p>
  return (
    <>
      <h2>Reviews</h2>
      {reviews.map((review) => <p key={review}>{review}</p>)}
    </>
  )
}
