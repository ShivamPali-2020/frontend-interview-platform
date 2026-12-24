import { useCart } from './CartContext'

export function Header() {
  const { count } = useCart()
  return (
    <header className="flex justify-between border-b border-gray-300 pb-4">
      <h1 className="text-xl font-semibold">Homeware</h1>
      <span>{`Cart (${count})`}</span>
    </header>
  )
}
