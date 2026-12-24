import { useDeferredValue, useState } from 'react'
import { DishList } from './DishList'

export default function App() {
  const [query, setQuery] = useState('')
  const listQuery = useDeferredValue(query)
  const isStale = query !== listQuery
  return (
    <>
      <label>Search <input value={query} onChange={(e) => setQuery(e.target.value)} /></label>
      <div style={{ opacity: isStale ? 0.5 : 1 }} aria-busy={isStale}>
        <DishList query={listQuery} />
      </div>
    </>
  )
}
