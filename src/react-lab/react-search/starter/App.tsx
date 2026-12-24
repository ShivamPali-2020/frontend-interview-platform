import { useEffect, useState } from 'react'
import { products, type Product } from './data'
import { ProductRow } from './ProductRow'

// This page mostly works. Find out where it does not.
export default function App() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [sort, setSort] = useState('Featured')
  const [visible, setVisible] = useState<Product[]>(products)
  const [count, setCount] = useState(products.length)

  useEffect(() => {
    setVisible(visible.filter((p) => p.name.includes(search)))
  }, [search])

  useEffect(() => {
    if (category !== 'All') setVisible(products.filter((p) => p.category === category))
  }, [category])

  useEffect(() => {
    if (sort === 'Price: low to high') setVisible(products.sort((a, b) => a.price - b.price))
    if (sort === 'Price: high to low') setVisible(products.sort((a, b) => b.price - a.price))
  }, [sort])

  useEffect(() => {
    setCount(visible.length)
  }, [visible])

  return (
    <main className="mx-auto max-w-2xl p-6">
      <div className="flex flex-wrap gap-4">
        <label className="flex flex-col text-sm">
          Search
          <input className="rounded border border-gray-400 px-2 py-1" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <label className="flex flex-col text-sm">
          Category
          <select className="rounded border border-gray-400 px-2 py-1" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option>All</option>
            <option>Furniture</option>
            <option>Lighting</option>
            <option>Kitchen</option>
          </select>
        </label>
        <label className="flex flex-col text-sm">
          Sort by
          <select className="rounded border border-gray-400 px-2 py-1" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option>Featured</option>
            <option>Price: low to high</option>
            <option>Price: high to low</option>
          </select>
        </label>
      </div>
      <p className="my-4">{count} products</p>
      <ul className="divide-y divide-gray-200">
        {visible.map((product, index) => (
          <ProductRow key={index} product={product} />
        ))}
      </ul>
    </main>
  )
}
