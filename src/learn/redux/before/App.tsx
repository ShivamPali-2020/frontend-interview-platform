import { Provider, useDispatch, useSelector } from 'react-redux'
import { couponUsed, dishAdded, lastDishRemoved } from './actions'
import type { CartState } from './reducer'
import { store } from './store'

const menu = [
  { name: 'Paneer thali', price: 190 },
  { name: 'Idli sambar', price: 120 },
]

export default function App() {
  return (
    <Provider store={store}>
      <h1>Dabba</h1>
      <Menu />
      <Cart />
    </Provider>
  )
}

function Menu() {
  const dispatch = useDispatch()
  return (
    <ul>
      {menu.map((dish) => (
        <li key={dish.name}>
          <h3>{dish.name}, ₹{dish.price}</h3>
          <button onClick={() => dispatch(dishAdded(dish))}>Add</button>
        </li>
      ))}
    </ul>
  )
}

function Cart() {
  const dishes = useSelector((state: CartState) => state.dishes)
  const discount = useSelector((state: CartState) => state.discount)
  const dispatch = useDispatch()
  const sum = dishes.reduce((total, dish) => total + dish.price, 0)

  return (
    <div className="card">
      <h2>Bill: ₹{Math.round(sum * (1 - discount / 100))}</h2>
      <p>{dishes.map((dish) => dish.name).join(', ') || 'Your cart is empty'}</p>
      <div className="row">
        <button className="quiet" onClick={() => dispatch(couponUsed(20))}>Use the 20% coupon</button>
        <button className="quiet" onClick={() => dispatch(lastDishRemoved())}>Remove the last dish</button>
      </div>
    </div>
  )
}
