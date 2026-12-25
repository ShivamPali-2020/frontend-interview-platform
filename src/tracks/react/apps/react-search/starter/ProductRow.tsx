import { useState } from 'react'
import type { Product } from './data'

export function ProductRow({ product }: { product: Product }) {
  const [saved, setSaved] = useState(false)
  return (
    <li className="flex items-center gap-4 py-3">
      <span className="flex-1">{product.name}</span>
      <span>€{product.price}</span>
      <button aria-label={`Save ${product.name}`} aria-pressed={saved} className={saved ? 'text-red-600' : 'text-gray-500'} onClick={() => setSaved(!saved)}>
        ♥
      </button>
    </li>
  )
}
