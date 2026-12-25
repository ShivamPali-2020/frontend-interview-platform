import { useState } from 'react'
import { DishList } from './DishList'

export default function App() {
  const [query, setQuery] = useState('')
  return (
    <>
      <label>Search <input value={query} onChange={(e) => setQuery(e.target.value)} /></label>
      <DishList query={query} />
    </>
  )
}
