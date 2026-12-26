import { DELIVERY } from './bikes.js'

/** The bikes as somebody wants to see them. They come from the server with the newest one first. */
export function view(bikes, order, withDelivery) {
  let shown = bikes
  if (order === 'price') shown = shown.sort((a, b) => a.price - b.price)
  if (order === 'size') shown = shown.sort((a, b) => a.size - b.size)
  if (withDelivery) {
    shown = shown.map((bike) => {
      bike.price += DELIVERY
      return bike
    })
  }
  return shown
}
