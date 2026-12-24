import { configureStore, createSlice } from '@reduxjs/toolkit'
import { useDispatch, useSelector } from 'react-redux'
import { ordersReducer } from './ordersSlice'

const screenSlice = createSlice({
  name: 'screen',
  initialState: { sound: true },
  reducers: { soundToggled(state) { state.sound = !state.sound } },
})
export const { soundToggled } = screenSlice.actions

export const store = configureStore({ reducer: { orders: ordersReducer, screen: screenSlice.reducer } })

export type RootState = ReturnType<typeof store.getState>
export const useAppSelector = useSelector.withTypes<RootState>()
export const useAppDispatch = useDispatch.withTypes<typeof store.dispatch>()
