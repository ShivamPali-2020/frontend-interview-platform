import { COUPON_USED, DISH_ADDED, LAST_DISH_REMOVED } from './constants'

export type Dish = { name: string; price: number }
export type CartState = { dishes: Dish[]; discount: number }
type Action = { type: string; payload?: any }

const initialState: CartState = { dishes: [], discount: 0 }

export function cartReducer(state = initialState, action: Action): CartState {
  switch (action.type) {
    case DISH_ADDED:
      return { ...state, dishes: [...state.dishes, action.payload] }
    case LAST_DISH_REMOVED:
      state.dishes.pop()
      return state
    case COUPON_USED:
      return { ...state, discount: action.payload }
    default:
      return state
  }
}
