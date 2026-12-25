import { Profiler, useState } from 'react'
import { orders } from './data'
import { Orders } from './Orders'
import { Summary } from './Summary'

const report = (id: string, phase: string, duration: number) => console.log(`${id}: ${duration.toFixed(1)} ms`)

export default function App() {
  const [search, setSearch] = useState('')
  const found = orders.filter((order) => order.dish.toLowerCase().includes(search.toLowerCase()))

  return (
    <>
      <h1>Orders of today</h1>
      <label>Search a dish <input value={search} onChange={(e) => setSearch(e.target.value)} /></label>
      <Profiler id="Summary" onRender={report}>
        <Summary orders={found} />
      </Profiler>
      <Profiler id="Orders" onRender={report}>
        <Orders orders={found} />
      </Profiler>
    </>
  )
}
