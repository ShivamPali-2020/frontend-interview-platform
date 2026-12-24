import { Component, useState, type ReactNode } from 'react'

type Review = { text: string; author: { name: string } | null }

const reviews: Review[] = [
  { text: 'Like at home.', author: { name: 'Asha' } },
  { text: 'Too much ghee. Perfect.', author: null }, // the account was deleted
]

function Reviews() {
  return (
    <>
      <h2>Reviews</h2>
      {/* Still broken on purpose, so that you can see the boundary at work. */}
      {reviews.map((review) => <p key={review.text}>"{review.text}" {review.author!.name}</p>)}
    </>
  )
}

type BoundaryProps = { fallback: ReactNode; children: ReactNode }

class ErrorBoundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: Error) {
    console.log('Report to the team:', error.message)
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

export default function App() {
  const [cart, setCart] = useState(0)
  const [open, setOpen] = useState(false)
  return (
    <>
      <header>
        <h1>Dabba</h1>
        <span className="badge">Cart: {cart}</span>
      </header>
      <ul>
        <li>
          <h3>Paneer thali</h3>
          <button onClick={() => setCart(cart + 1)}>Add</button>
        </li>
      </ul>
      <button className="quiet" onClick={() => setOpen(true)}>Show reviews</button>
      {open && (
        <ErrorBoundary fallback={<p role="alert">Reviews are not available right now. You can still order.</p>}>
          <Reviews />
        </ErrorBoundary>
      )}
    </>
  )
}
