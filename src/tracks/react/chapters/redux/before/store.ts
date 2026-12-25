import { legacy_createStore as createStore } from '@reduxjs/toolkit'
import { cartReducer } from './reducer'

export const store = createStore(cartReducer)
