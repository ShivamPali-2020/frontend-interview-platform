import { createContext, useContext, useState, type ReactNode } from 'react'

type AppState = {
  query: string
  setQuery: (query: string) => void
  cart: string[]
  add: (dish: string) => void
}
const AppContext = createContext<AppState | null>(null)
const useApp = () => useContext(AppContext)!

function AppProvider({ children }: { children: ReactNode }) {
  const [query, setQuery] = useState('')
  const [cart, setCart] = useState<string[]>([])
  const add = (dish: string) => setCart([...cart, dish])
  return <AppContext value={{ query, setQuery, cart, add }}>{children}</AppContext>
}

const dishes = ['Dal tadka', 'Dal makhani', 'Paneer thali']

function Menu() {
  const { query, setQuery, add } = useApp()
  console.log('Menu renders')
  return (
    <>
      <label>Search <input value={query} onChange={(e) => setQuery(e.target.value)} /></label>
      <ul>
        {dishes.filter((dish) => dish.toLowerCase().includes(query.toLowerCase())).map((dish) => (
          <li key={dish}><h3>{dish}</h3><button onClick={() => add(dish)}>Add</button></li>
        ))}
      </ul>
    </>
  )
}

function CartBadge() {
  const { cart } = useApp()
  console.log('CartBadge renders')
  return <span className="badge">Cart: {cart.length}</span>
}

function CartList() {
  const { cart } = useApp()
  console.log('CartList renders')
  return <small>{cart.join(', ') || 'Nothing in the cart yet'}</small>
}

export default function App() {
  return (
    <AppProvider>
      <header><h1>Dabba</h1><CartBadge /></header>
      <Menu />
      <CartList />
    </AppProvider>
  )
}
