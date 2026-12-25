import { Outlet, useLoaderData, useSearchParams, type RouteObject } from 'react-router'
import { fetchCity, fetchDishes, type City, type Dish } from './api'
import { Browser } from './Browser'

const routes: RouteObject[] = [
  {
    path: '/:city',
    loader: ({ params }) => fetchCity(params.city!),
    Component: CityLayout,
    HydrateFallback: () => <p>Loading…</p>,
    children: [
      { index: true, loader: ({ params }) => fetchDishes(params.city!), Component: Menu },
    ],
  },
]

export default function App() {
  return <Browser routes={routes} start="/pune" />
}

function CityLayout() {
  const city = useLoaderData<City>()
  return (
    <>
      <header>
        <h1>Dabba {city.name}</h1>
        <span className="badge">Order before {city.deadline}</span>
      </header>
      <Outlet />
    </>
  )
}

function Menu() {
  const dishes = useLoaderData<Dish[]>()
  const [params, setParams] = useSearchParams()
  const onlyVeg = params.get('diet') === 'veg'

  return (
    <>
      <label>
        <input type="checkbox" checked={onlyVeg} onChange={(e) => setParams(e.target.checked ? { diet: 'veg' } : {})} />
        Only vegetarian
      </label>
      <ul>
        {dishes.filter((dish) => dish.veg || !onlyVeg).map((dish) => <li key={dish.id}>{dish.name}</li>)}
      </ul>
    </>
  )
}
