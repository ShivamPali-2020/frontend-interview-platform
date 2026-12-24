import type { Product } from './data'

export const SORTS = {
  featured: 'Featured',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
} as const
export type SortId = keyof typeof SORTS
export type Filters = { search: string; category: string; sort: SortId }

export const categoriesOf = (products: Product[]) => [...new Set(products.map((p) => p.category))].sort()

export function applyFilters(products: Product[], { search, category, sort }: Filters) {
  const text = search.trim().toLowerCase()
  // filter returns a new array, so sorting it leaves the data alone.
  const found = products.filter((p) => p.name.toLowerCase().includes(text) && (category === 'All' || p.category === category))
  if (sort === 'price-asc') found.sort((a, b) => a.price - b.price)
  if (sort === 'price-desc') found.sort((a, b) => b.price - a.price)
  return found
}
