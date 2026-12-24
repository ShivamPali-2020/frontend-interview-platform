import { useCart } from './CartContext'
import { products } from './data'
import { formatPrice } from './money'

export function ProductList() {
  const { quantityOf, setQuantity } = useCart()
  return (
    <ul className="space-y-3">
      {products.map(({ id, name, price, stock }) => (
        <li key={id} className="flex items-center justify-between">
          <span>{name} <span className="text-gray-500">{formatPrice(price)}</span></span>
          <button
            className="rounded bg-gray-900 px-3 py-1 text-white disabled:opacity-40"
            disabled={quantityOf(id) >= stock}
            onClick={() => setQuantity(id, quantityOf(id) + 1)}
          >
            Add {name}
          </button>
        </li>
      ))}
    </ul>
  )
}
