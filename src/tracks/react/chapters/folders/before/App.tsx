import { CartSummary } from './components/CartSummary'
import { DishList } from './components/DishList'
import { useCart } from './hooks/useCart'

export default function App() {
  const cart = useCart()
  return (
    <>
      <CartSummary items={cart.items} />
      <DishList onAdd={cart.add} />
    </>
  )
}
