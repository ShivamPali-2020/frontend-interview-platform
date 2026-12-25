import { createContext, useContext, useReducer, useRef, type ReactNode } from 'react'
import { updateQuantity } from './api'
import { cartReducer, emptyCart } from './cartReducer'
import { products } from './data'

function useCartState() {
  const [{ lines, failedId }, dispatch] = useReducer(cartReducer, emptyCart)
  const changes = useRef(0)

  const quantityOf = (id: string) => lines[id]?.quantity ?? 0
  const items = products.filter((p) => quantityOf(p.id) > 0).map((product) => ({ product, quantity: quantityOf(product.id) }))

  async function setQuantity(id: string, quantity: number) {
    const change = ++changes.current
    dispatch({ type: 'changed', id, quantity, change })
    try {
      await updateQuantity(id, quantity)
      dispatch({ type: 'accepted', id, quantity, change })
    } catch {
      dispatch({ type: 'refused', id, change })
    }
  }

  return {
    items,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: items.reduce((sum, item) => sum + item.quantity * item.product.price, 0),
    failedProduct: products.find((p) => p.id === failedId),
    quantityOf,
    setQuantity,
  }
}

const CartContext = createContext<ReturnType<typeof useCartState> | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  return <CartContext value={useCartState()}>{children}</CartContext>
}

export function useCart() {
  const cart = useContext(CartContext)
  if (!cart) throw new Error('useCart needs a CartProvider')
  return cart
}
