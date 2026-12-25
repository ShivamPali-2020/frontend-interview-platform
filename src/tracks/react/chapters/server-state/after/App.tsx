import { useState } from 'react'
import { fetchStock, placeOrder } from './api'
import { refresh, useQuery } from './query'

function Header() {
  const stock = useQuery('stock', fetchStock)
  return (
    <header>
      <h1>Dabba</h1>
      <span className="badge">Header: {stock ?? '…'} left</span>
    </header>
  )
}

function Menu() {
  const stock = useQuery('stock', fetchStock)

  async function order() {
    await placeOrder()
    await refresh('stock', fetchStock)
  }

  return (
    <div className="card row">
      <h3>Paneer thali</h3>
      <span className="badge">Menu: {stock ?? '…'} left</span>
      <button onClick={order}>Order</button>
    </div>
  )
}

export default function App() {
  const [page, setPage] = useState('menu')
  return (
    <>
      <Header />
      {page === 'menu' ? <Menu /> : <p>Your profile</p>}
      <p>
        <button className="quiet" onClick={() => setPage(page === 'menu' ? 'profile' : 'menu')}>
          {page === 'menu' ? 'Go to profile' : 'Back to the menu'}
        </button>
      </p>
    </>
  )
}
