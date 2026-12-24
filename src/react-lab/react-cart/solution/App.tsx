import { Cart } from './Cart'
import { CartProvider } from './CartContext'
import { Header } from './Header'
import { ProductList } from './ProductList'

export default function App() {
  return (
    <CartProvider>
      <div className="mx-auto max-w-3xl p-6">
        <Header />
        <div className="mt-6 grid gap-8 sm:grid-cols-2">
          <ProductList />
          <Cart />
        </div>
      </div>
    </CartProvider>
  )
}
