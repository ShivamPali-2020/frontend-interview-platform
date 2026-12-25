/** `price` is in cents. */
export type Product = { id: string; name: string; price: number; stock: number }

export const products: Product[] = [
  { id: 'mug', name: 'Mug', price: 1499, stock: 5 },
  { id: 'lamp', name: 'Lamp', price: 4495, stock: 2 },
  { id: 'rug', name: 'Rug', price: 12900, stock: 1 },
  { id: 'candle', name: 'Candle', price: 799, stock: 12 },
]
