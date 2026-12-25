import type { Item } from './useCart'
import { withCoupon } from './coupon'
import { formatPrice } from '../../shared/price'

export function CartSummary({ items }: { items: Item[] }) {
  const sum = items.reduce((total, item) => total + item.price, 0)
  return (
    <header>
      <h1>Your cart</h1>
      <h3>To pay: {formatPrice(withCoupon(sum))}</h3>
    </header>
  )
}
