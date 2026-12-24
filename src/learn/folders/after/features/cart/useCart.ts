import { useState } from 'react'

export type Item = { name: string; price: number }

export function useCart() {
  const [items, setItems] = useState<Item[]>([])
  return { items, add: (item: Item) => setItems((all) => [...all, item]) }
}
