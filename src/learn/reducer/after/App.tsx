import { useReducer } from 'react'

type Dish = { name: string; price: number }
const rajma: Dish = { name: 'Rajma chawal', price: 120 }

type Cart = { items: Dish[]; coupon: number }
type Action =
  | { type: 'added'; dish: Dish }
  | { type: 'couponApplied'; amount: number }
  | { type: 'cleared' }

const empty: Cart = { items: [], coupon: 0 }

function cartReducer(cart: Cart, action: Action): Cart {
  switch (action.type) {
    case 'added':
      return { ...cart, items: [...cart.items, action.dish] }
    case 'couponApplied':
      return cart.items.length ? { ...cart, coupon: action.amount } : cart
    case 'cleared':
      return empty
  }
}

export default function App() {
  const [cart, dispatch] = useReducer(cartReducer, empty)
  const total = cart.items.reduce((sum, dish) => sum + dish.price, 0) - cart.coupon

  return (
    <>
      <header>
        <h1>Your cart</h1>
        <h3>Total: ₹{total}</h3>
      </header>
      <div className="row">
        <button onClick={() => dispatch({ type: 'added', dish: rajma })}>Add rajma chawal</button>
        <button className="quiet" onClick={() => dispatch({ type: 'couponApplied', amount: 50 })}>Apply coupon (₹50)</button>
        <button className="quiet" onClick={() => dispatch({ type: 'cleared' })}>Clear</button>
      </div>
      <p>{cart.items.length} dishes{cart.coupon > 0 && `, coupon ₹${cart.coupon}`}</p>
    </>
  )
}
