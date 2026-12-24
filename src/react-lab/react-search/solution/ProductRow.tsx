import type { Product } from './data'

type ProductRowProps = { product: Product; saved: boolean; onToggle: () => void }

export function ProductRow({ product, saved, onToggle }: ProductRowProps) {
  return (
    <li className="flex items-center gap-4 py-3">
      <span className="flex-1">{product.name}</span>
      <span>€{product.price}</span>
      <button aria-label={`Save ${product.name}`} aria-pressed={saved} className={saved ? 'text-red-600' : 'text-gray-500'} onClick={onToggle}>
        ♥
      </button>
    </li>
  )
}
