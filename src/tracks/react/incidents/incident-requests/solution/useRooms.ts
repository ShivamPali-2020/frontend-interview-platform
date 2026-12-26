import { useEffect, useState, useSyncExternalStore } from 'react'
import { findRooms, REFRESH, type Filters, type Room } from './api'

/** The free rooms for these filters. Asks again from time to time, as long as somebody sees the page. */
export function useRooms({ city, guests, price: [min, max] }: Filters) {
  const [rooms, setRooms] = useState<Room[]>()
  const seen = useSyncExternalStore(onVisibility, () => document.visibilityState === 'visible')

  // The filters are a new object in every render, and only what is in it says whether they have changed.
  useEffect(() => {
    if (!seen) return
    let current = true
    async function load() {
      const found = await findRooms({ city, guests, price: [min, max] })
      if (current) setRooms(found)
    }
    void load()
    const timer = setInterval(load, REFRESH)
    return () => {
      current = false
      clearInterval(timer)
    }
  }, [city, guests, min, max, seen])

  return rooms
}

function onVisibility(listener: () => void) {
  document.addEventListener('visibilitychange', listener)
  return () => document.removeEventListener('visibilitychange', listener)
}
