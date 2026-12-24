import { useEffect, useState } from 'react'
import { Outlet, useParams, type RouteObject } from 'react-router'
import { fetchCity, fetchDishes, type City, type Dish } from './api'
import { Browser } from './Browser'

const routes: RouteObject[] = [
  { path: '/:city', Component: CityLayout, children: [{ index: true, Component: Menu }] },
]

export default function App() {
  return <Browser routes={routes} start="/pune" />
}

function CityLayout() {
  const params = useParams()
  const [city, setCity] = useState<City>()
  useEffect(() => void fetchCity(params.city!).then(setCity), [params.city])

  if (!city) return <p>Loading the city…</p>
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
  const params = useParams()
  const [dishes, setDishes] = useState<Dish[]>()
  const [onlyVeg, setOnlyVeg] = useState(false)
  useEffect(() => void fetchDishes(params.city!).then(setDishes), [params.city])

  if (!dishes) return <p>Loading the menu…</p>
  return (
    <>
      <label>
        <input type="checkbox" checked={onlyVeg} onChange={(e) => setOnlyVeg(e.target.checked)} />
        Only vegetarian
      </label>
      <ul>
        {dishes.filter((dish) => dish.veg || !onlyVeg).map((dish) => <li key={dish.id}>{dish.name}</li>)}
      </ul>
    </>
  )
}
