import { useEffect, useState } from 'react'
import { fetchMenu } from './api'

export default function App() {
  const [area, setArea] = useState('Aundh')
  return (
    <>
      <div className="row">
        {['Aundh', 'Kothrud', 'Baner', 'Wakad'].map((name) => (
          <button key={name} aria-pressed={name === area} className="quiet" onClick={() => setArea(name)}>{name}</button>
        ))}
      </div>
      <h2>{area}</h2>
      <Menu area={area} />
    </>
  )
}

function Menu({ area }: { area: string }) {
  const [dishes, setDishes] = useState<string[]>([])

  useEffect(() => {
    void fetchMenu(area).then((found) => {
      console.log('answer for', area)
      setDishes(found)
    })
  }, [area])

  return <ul>{dishes.map((dish) => <li key={dish}>{dish}</li>)}</ul>
}
