import { Provider } from 'react-redux'
import { couponUsed, dishAdded, lastDishRemoved, selectBill, selectDishes } from './cartSlice'
import { store, useAppDispatch, useAppSelector } from './store'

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
  const dispatch = useAppDispatch()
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
  const dishes = useAppSelector(selectDishes)
  const bill = useAppSelector(selectBill)
  const dispatch = useAppDispatch()

  return (
    <div className="card">
      <h2>Bill: ₹{bill}</h2>
      <p>{dishes.map((dish) => dish.name).join(', ') || 'Your cart is empty'}</p>
      <div className="row">
        <button className="quiet" onClick={() => dispatch(couponUsed(20))}>Use the 20% coupon</button>
        <button className="quiet" onClick={() => dispatch(lastDishRemoved())}>Remove the last dish</button>
      </div>
    </div>
  )
}
