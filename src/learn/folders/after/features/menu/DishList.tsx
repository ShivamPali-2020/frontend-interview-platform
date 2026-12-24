import { formatPrice } from '../../shared/price'

type Dish = { name: string; price: number }

const dishes: Dish[] = [
  { name: 'Rajma chawal', price: 120 },
  { name: 'Paneer thali', price: 180 },
]

export function DishList({ onAdd }: { onAdd: (dish: Dish) => void }) {
  return (
    <ul>
      {dishes.map((dish) => (
        <li key={dish.name}>
          <h3>{dish.name}</h3>
          <span>{formatPrice(dish.price)}</span>
          <button onClick={() => onAdd(dish)}>Add</button>
        </li>
      ))}
    </ul>
  )
}
