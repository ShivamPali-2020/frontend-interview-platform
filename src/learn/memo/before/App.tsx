import { memo, useState } from 'react'

const dishes = [
  { id: 'rajma', name: 'Rajma chawal' },
  { id: 'thali', name: 'Paneer thali' },
  { id: 'biryani', name: 'Veg biryani' },
  { id: 'curd', name: 'Curd rice' },
]

type DishProps = {
  dish: { id: string; name: string }
  quantity: number
  labels: { add: string }
  onAdd: () => void
}

const Dish = memo(function Dish({ dish, quantity, labels, onAdd }: DishProps) {
  console.log(`${dish.name} renders`)
  return (
    <li>
      <h3>{dish.name}</h3>
      <span className="badge">{quantity}</span>
      <button onClick={onAdd}>{labels.add}</button>
    </li>
  )
})

export default function App() {
  const [cart, setCart] = useState<Record<string, number>>({})

  function add(id: string) {
    setCart({ ...cart, [id]: (cart[id] ?? 0) + 1 })
  }

  return (
    <>
      <h1>Menu</h1>
      <ul>
        {dishes.map((dish) => (
          <Dish
            key={dish.id}
            dish={dish}
            quantity={cart[dish.id] ?? 0}
            labels={{ add: 'Add' }}
            onAdd={() => add(dish.id)}
          />
        ))}
      </ul>
    </>
  )
}
