import { useEffect } from 'react'
import { Provider } from 'react-redux'
import { loadOrders, selectOpenOrders, selectStatus } from './ordersSlice'
import { soundToggled, store, useAppDispatch, useAppSelector } from './store'

export default function App() {
  return (
    <Provider store={store}>
      <header><h1>Kitchen Mumbai</h1><SoundButton /></header>
      <OrderList />
    </Provider>
  )
}

function SoundButton() {
  const sound = useAppSelector((state) => state.screen.sound)
  const dispatch = useAppDispatch()
  return <button className="quiet" onClick={() => dispatch(soundToggled())}>Sound: {sound ? 'on' : 'off'}</button>
}

function OrderList() {
  const status = useAppSelector(selectStatus)
  const open = useAppSelector(selectOpenOrders)
  const dispatch = useAppDispatch()
  useEffect(() => void dispatch(loadOrders()), [dispatch])
  console.log('OrderList renders')

  if (status === 'failed') {
    return (
      <>
        <p role="alert" className="error">The orders could not be loaded. There may be some.</p>
        <button onClick={() => dispatch(loadOrders())}>Try again</button>
      </>
    )
  }
  if (status !== 'ready') return <p>Loading…</p>
  if (open.length === 0) return <p>No orders today. Enjoy your break!</p>
  return <ul>{open.map((order) => <li key={order.id}>{order.dish}</li>)}</ul>
}
