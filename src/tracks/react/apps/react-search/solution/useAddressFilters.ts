import { useState } from 'react'
import { SORTS, type Filters, type SortId } from './filters'

function read(categories: string[]): Filters {
  const query = new URLSearchParams(location.search)
  const category = query.get('category') ?? 'All'
  const sort = query.get('sort') ?? 'featured'
  return {
    search: query.get('q') ?? '',
    category: categories.includes(category) ? category : 'All',
    sort: Object.hasOwn(SORTS, sort) ? (sort as SortId) : 'featured',
  }
}

function write({ search, category, sort }: Filters) {
  const url = new URL(location.href)
  const set = (name: string, value: string, isDefault: boolean) =>
    isDefault ? url.searchParams.delete(name) : url.searchParams.set(name, value)
  set('q', search.trim(), !search.trim())
  set('category', category, category === 'All')
  set('sort', sort, sort === 'featured')
  history.replaceState(history.state, '', url)
}

/** Filters that start from the address and keep it up to date. */
export function useAddressFilters(categories: string[]) {
  const [filters, setFilters] = useState(() => read(categories))
  function update(next: Filters) {
    setFilters(next)
    write(next)
  }
  return [filters, update] as const
}
