import { useState } from 'react'
import { products } from './data'
import { applyFilters, categoriesOf, SORTS, type SortId } from './filters'
import { ProductRow } from './ProductRow'
import { useAddressFilters } from './useAddressFilters'

const categories = () => ['All', ...categoriesOf(products)]

export default function App() {
  const [filters, setFilters] = useAddressFilters(categories())
  const [savedIds, setSavedIds] = useState<ReadonlySet<string>>(new Set())
  const [onlySaved, setOnlySaved] = useState(false)

  // Everything below follows from the four values above.
  const visible = applyFilters(products, filters).filter((p) => !onlySaved || savedIds.has(p.id))

  function toggleSaved(id: string) {
    const next = new Set(savedIds)
    if (!next.delete(id)) next.add(id)
    setSavedIds(next)
  }

  function clear() {
    setFilters({ ...filters, search: '', category: 'All' })
    setOnlySaved(false)
  }

  const control = 'rounded border border-gray-400 px-2 py-1'
  return (
    <main className="mx-auto max-w-2xl p-6">
      <div className="flex flex-wrap items-end gap-4">
        <label className="flex flex-col text-sm">
          Search
          <input className={control} value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
        </label>
        <label className="flex flex-col text-sm">
          Category
          <select className={control} value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
            {categories().map((name) => <option key={name}>{name}</option>)}
          </select>
        </label>
        <label className="flex flex-col text-sm">
          Sort by
          <select className={control} value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value as SortId })}>
            {Object.entries(SORTS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
        <label className="flex gap-2 text-sm">
          <input type="checkbox" checked={onlySaved} onChange={(e) => setOnlySaved(e.target.checked)} />
          Only saved
        </label>
      </div>
      <p role="status" className="my-4">{visible.length === 1 ? '1 product' : `${visible.length} products`}</p>
      {visible.length > 0 ? (
        <ul className="divide-y divide-gray-200">
          {visible.map((product) => (
            <ProductRow key={product.id} product={product} saved={savedIds.has(product.id)} onToggle={() => toggleSaved(product.id)} />
          ))}
        </ul>
      ) : (
        <div className="space-y-3">
          <p>No products match</p>
          <button className="rounded bg-gray-900 px-3 py-1.5 text-white" onClick={clear}>Clear filters</button>
        </div>
      )}
    </main>
  )
}
