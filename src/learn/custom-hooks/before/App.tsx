import { useEffect, useState } from 'react'
import { fetchMenu, fetchRiders } from './api'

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
  const [dishes, setDishes] = useState<string[]>()

  useEffect(() => {
    let ignore = false
    setDishes(undefined)
    void fetchMenu(area).then((found) => {
      if (!ignore) setDishes(found)
    })
    return () => {
      ignore = true
    }
  }, [area])

  return (
    <section>
      <h2>Menu, {area}</h2>
      {dishes ? dishes.map((dish) => <p key={dish}>{dish}</p>) : <p>Loading…</p>}
    </section>
  )
}

function Riders({ area }: { area: string }) {
  const [riders, setRiders] = useState<string[]>()

  useEffect(() => {
    setRiders(undefined)
    void fetchRiders(area).then((found) => {
      setRiders(found)
    })
  }, [area])

  return (
    <section>
      <h2>Riders, {area}</h2>
      {riders ? riders.map((rider) => <p key={rider}>{rider}</p>) : <p>Loading…</p>}
    </section>
  )
}
