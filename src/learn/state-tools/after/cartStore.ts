import { useSyncExternalStore } from 'react'

let cart: string[] = []
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

export function addToCart(dish: string) {
  cart = [...cart, dish]
  listeners.forEach((listener) => listener())
}

/** Renders the component only when the selected part changes. */
export const useCart = <T>(select: (cart: string[]) => T) =>
  useSyncExternalStore(subscribe, () => select(cart))
