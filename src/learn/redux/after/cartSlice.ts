import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { RootState } from './store'

export type Dish = { name: string; price: number }

const cartSlice = createSlice({
  name: 'cart',
  initialState: { dishes: [] as Dish[], discount: 0 },
  reducers: {
    dishAdded(state, action: PayloadAction<Dish>) {
      state.dishes.push(action.payload)
    },
    lastDishRemoved(state) {
      state.dishes.pop()
    },
    couponUsed(state, action: PayloadAction<number>) {
      state.discount = action.payload
    },
  },
})

export const { dishAdded, lastDishRemoved, couponUsed } = cartSlice.actions
export const cartReducer = cartSlice.reducer

export const selectDishes = (state: RootState) => state.cart.dishes
export const selectBill = (state: RootState) => {
  const sum = state.cart.dishes.reduce((total, dish) => total + dish.price, 0)
  return Math.round(sum * (1 - state.cart.discount / 100))
}
