import { Activity, useState } from 'react'
import { BigOrder } from './BigOrder'
import { Menu } from './Menu'

export default function App() {
  const [tab, setTab] = useState<'order' | 'menu'>('order')
  return (
    <>
      <h1>Lunch for the whole office</h1>
      <div className="row" style={{ marginBottom: 12 }}>
        <button className="quiet" aria-pressed={tab === 'order'} onClick={() => setTab('order')}>Your order</button>
        <button className="quiet" aria-pressed={tab === 'menu'} onClick={() => setTab('menu')}>Menu</button>
      </div>
      <Activity mode={tab === 'order' ? 'visible' : 'hidden'}><BigOrder /></Activity>
      <Activity mode={tab === 'menu' ? 'visible' : 'hidden'}><Menu /></Activity>
    </>
  )
}
