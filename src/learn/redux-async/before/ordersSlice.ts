import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { fetchOrders, type Order } from './api'

export const loadOrders = createAsyncThunk('orders/load', () => fetchOrders())

const ordersSlice = createSlice({
  name: 'orders',
  initialState: { loading: false, list: [] as Order[] },
  reducers: {},
  extraReducers: (builder) =>
    builder
      .addCase(loadOrders.pending, (state) => { state.loading = true })
      .addCase(loadOrders.rejected, (state) => { state.loading = false })
      .addCase(loadOrders.fulfilled, (state, action) => {
        state.loading = false
        state.list = action.payload
      }),
})

export const ordersReducer = ordersSlice.reducer
