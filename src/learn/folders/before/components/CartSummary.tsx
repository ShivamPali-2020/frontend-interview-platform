import type { Item } from '../hooks/useCart'
import { withCoupon } from '../utils/coupon'
import { formatPrice } from '../utils/price'

export function CartSummary({ items }: { items: Item[] }) {
  const sum = items.reduce((total, item) => total + item.price, 0)
  return (
    <header>
      <h1>Your cart</h1>
      <h3>To pay: {formatPrice(withCoupon(sum))}</h3>
    </header>
  )
}
