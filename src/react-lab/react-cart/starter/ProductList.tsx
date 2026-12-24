import { products } from './data'

export function ProductList() {
  return (
    <ul className="space-y-3">
      {products.map((product) => (
        <li key={product.id} className="flex items-center justify-between">
          {product.name}
          <button className="rounded bg-gray-900 px-3 py-1 text-white disabled:opacity-40">Add {product.name}</button>
        </li>
      ))}
    </ul>
  )
}
