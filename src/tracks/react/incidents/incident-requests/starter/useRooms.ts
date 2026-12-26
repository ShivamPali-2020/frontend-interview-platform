import { useEffect, useState } from 'react'
import { findRooms, REFRESH, type Filters, type Room } from './api'

/** The free rooms for these filters. Asks again from time to time. */
export function useRooms(filters: Filters) {
  const [rooms, setRooms] = useState<Room[]>()

  useEffect(() => {
    let current = true
    async function load() {
      const found = await findRooms(filters)
      if (current) setRooms(found)
    }
    void load()
    const timer = setInterval(load, REFRESH)
    return () => {
      current = false
      clearInterval(timer)
    }
  }, [filters])

  return rooms
}
