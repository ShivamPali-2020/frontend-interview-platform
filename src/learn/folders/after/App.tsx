import { CartSummary, CouponBanner, useCart } from './features/cart'
import { DishList } from './features/menu'

export default function App() {
  const cart = useCart()
  return (
    <>
      <CartSummary items={cart.items} />
      <CouponBanner />
      <DishList onAdd={cart.add} />
    </>
  )
}
