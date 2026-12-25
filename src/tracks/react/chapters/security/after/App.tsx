import { Review } from './Review'
import { reviews } from './reviews'

export default function App() {
  return (
    <>
      <h1>Dabba</h1>
      <p id="banner" className="ok">We cook today. Order until half past ten.</p>
      <h2>What people say</h2>
      <ul>{reviews.map((review) => <Review key={review.id} review={review} />)}</ul>
    </>
  )
}
