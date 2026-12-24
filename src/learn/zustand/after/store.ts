import { create } from 'zustand'

type Store = {
  cart: string[]
  note: string
  addDish: (dish: string) => void
  writeNote: (note: string) => void
}

export const useStore = create<Store>()((set) => ({
  cart: [],
  note: '',
  addDish: (dish) => set((s) => ({ cart: [...s.cart, dish] })),
  writeNote: (note) => set({ note }),
}))
