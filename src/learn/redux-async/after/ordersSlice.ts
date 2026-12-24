import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit'
import { fetchOrders, type Order } from './api'
import type { RootState } from './store'

export const loadOrders = createAsyncThunk('orders/load', () => fetchOrders())

type OrdersState = { status: 'idle' | 'loading' | 'ready' | 'failed'; list: Order[] }

const ordersSlice = createSlice({
  name: 'orders',
  initialState: { status: 'idle', list: [] } as OrdersState,
  reducers: {},
  extraReducers: (builder) =>
    builder
      .addCase(loadOrders.pending, (state) => { state.status = 'loading' })
      .addCase(loadOrders.rejected, (state) => { state.status = 'failed' })
      .addCase(loadOrders.fulfilled, (state, action) => {
        state.status = 'ready'
        state.list = action.payload
      }),
})

export const ordersReducer = ordersSlice.reducer

export const selectStatus = (state: RootState) => state.orders.status
export const selectOpenOrders = createSelector(
  [(state: RootState) => state.orders.list],
  (list) => list.filter((order) => !order.done),
)
