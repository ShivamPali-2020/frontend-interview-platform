import type { Item } from '../hooks/useCart'
import { COUPON_PERCENT } from '../utils/coupon'
import { formatPrice } from '../utils/price'

const dishes: Item[] = [
  { name: 'Rajma chawal', price: 120 },
  { name: 'Paneer thali', price: 180 },
]

export function DishList({ onAdd }: { onAdd: (item: Item) => void }) {
  return (
    <>
      <p className="ok">{COUPON_PERCENT}% off with your coupon</p>
      <ul>
        {dishes.map((dish) => (
          <li key={dish.name}>
            <h3>{dish.name}</h3>
            <span>{formatPrice(dish.price)}</span>
            <button onClick={() => onAdd(dish)}>Add</button>
          </li>
        ))}
      </ul>
    </>
  )
}
