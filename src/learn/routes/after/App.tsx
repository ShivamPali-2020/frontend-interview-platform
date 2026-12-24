import { Link, NavLink, Outlet, Route, Routes, useParams } from 'react-router'
import { Browser } from './Browser'
import { dishes } from './dishes'

export default function App() {
  return (
    <Browser>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<h2>Lunch from a kitchen near you</h2>} />
          <Route path="menu" element={<Menu />} />
          <Route path="menu/:dishId" element={<DishPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Browser>
  )
}

function Layout() {
  return (
    <>
      <header>
        <h1>Dabba</h1>
        <nav className="row">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/menu">Menu</NavLink>
        </nav>
      </header>
      <Outlet />
    </>
  )
}

function Menu() {
  return (
    <ul>
      {dishes.map((dish) => (
        <li key={dish.id}><Link to={`/menu/${dish.id}`}>{dish.name}</Link></li>
      ))}
    </ul>
  )
}

function DishPage() {
  const { dishId } = useParams()
  const dish = dishes.find((d) => d.id === Number(dishId))
  if (!dish) return <NotFound />
  return (
    <div className="card">
      <h2>{dish.name}</h2>
      <p>Cooked by {dish.cook}, ₹{dish.price}</p>
    </div>
  )
}

function NotFound() {
  return (
    <>
      <h2>Nothing here</h2>
      <Link to="/menu">See the menu</Link>
    </>
  )
}
