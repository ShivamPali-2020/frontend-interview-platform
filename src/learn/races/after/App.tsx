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
      <Menu key={area} area={area} />
    </>
  )
}

type State = { status: 'loading' } | { status: 'failed' } | { status: 'done'; dishes: string[] }

function Menu({ area }: { area: string }) {
  const [state, setState] = useState<State>({ status: 'loading' })

  useEffect(() => {
    let ignore = false
    fetchMenu(area).then(
      (dishes) => {
        if (!ignore) setState({ status: 'done', dishes })
      },
      () => {
        if (!ignore) setState({ status: 'failed' })
      },
    )
    return () => {
      ignore = true
    }
  }, [area])

  if (state.status === 'loading') return <p>Loading…</p>
  if (state.status === 'failed') return <p role="alert" className="error">The menu did not load. Please try again.</p>
  return <ul>{state.dishes.map((dish) => <li key={dish}>{dish}</li>)}</ul>
}
