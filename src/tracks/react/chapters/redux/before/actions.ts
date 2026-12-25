import { DISH_ADDED, LAST_DISH_REMOVED } from './constants'
import type { Dish } from './reducer'

export function dishAdded(dish: Dish) {
  return { type: DISH_ADDED, payload: dish }
}

export function lastDishRemoved() {
  return { type: LAST_DISH_REMOVED }
}

export function couponUsed(percent: number) {
  return { type: 'COUPON_USE', payload: percent }
}
