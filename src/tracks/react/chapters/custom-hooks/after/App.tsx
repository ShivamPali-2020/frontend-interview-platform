import { useState } from 'react'
import { fetchMenu, fetchRiders } from './api'
import { useRequest } from './hooks/useRequest'

export default function App() {
  const [area, setArea] = useState('Aundh')
  return (
    <>
      <div className="row">
        {['Aundh', 'Kothrud', 'Baner'].map((name) => (
          <button key={name} aria-pressed={name === area} className="quiet" onClick={() => setArea(name)}>{name}</button>
        ))}
      </div>
      <div className="split">
        <Menu area={area} />
        <Riders area={area} />
      </div>
    </>
  )
}

function Menu({ area }: { area: string }) {
  const menu = useRequest(fetchMenu, area)
  return (
    <section>
      <h2>Menu, {area}</h2>
      {menu.status === 'done' ? menu.data.map((dish) => <p key={dish}>{dish}</p>) : <Waiting status={menu.status} />}
    </section>
  )
}

function Riders({ area }: { area: string }) {
  const riders = useRequest(fetchRiders, area)
  return (
    <section>
      <h2>Riders, {area}</h2>
      {riders.status === 'done' ? riders.data.map((rider) => <p key={rider}>{rider}</p>) : <Waiting status={riders.status} />}
    </section>
  )
}

const Waiting = ({ status }: { status: 'loading' | 'failed' }) =>
  status === 'loading' ? <p>Loading…</p> : <p role="alert" className="error">This did not load.</p>
