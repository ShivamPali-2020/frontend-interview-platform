import { DELIVERY } from './bikes.js'

/** The bikes as somebody wants to see them. They come from the server with the newest one first, and all views share them. */
export function view(bikes, order, withDelivery) {
  let shown = bikes
  if (order === 'price') shown = shown.toSorted((a, b) => a.price - b.price)
  if (order === 'size') shown = shown.toSorted((a, b) => a.size - b.size)
  if (withDelivery) shown = shown.map((bike) => ({ ...bike, price: bike.price + DELIVERY }))
  return shown
}
