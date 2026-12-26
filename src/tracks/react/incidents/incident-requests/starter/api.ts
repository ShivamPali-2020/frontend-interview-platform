export type Filters = { city: string; guests: number; price: [min: number, max: number] }
export type Room = { id: number; name: string; city: string; beds: number; price: number }

/** How often the page asks again, because rooms come and go. In milliseconds. */
export const REFRESH = 10_000

const ROOMS: Room[] = [
  { id: 1, name: 'House by the lake', city: 'Udaipur', beds: 4, price: 5200 },
  { id: 2, name: 'Room with a balcony', city: 'Goa', beds: 2, price: 2400 },
  { id: 3, name: 'Hut on the beach', city: 'Goa', beds: 2, price: 1800 },
  { id: 4, name: 'Villa with a pool', city: 'Goa', beds: 6, price: 9500 },
  { id: 5, name: 'Old town flat', city: 'Udaipur', beds: 2, price: 1900 },
  { id: 6, name: 'Attic in the old town', city: 'Kochi', beds: 2, price: 2100 },
]

let sent = 0
const listeners = new Set<() => void>()

/** Asks the server for free rooms. */
export async function findRooms({ city, guests, price: [min, max] }: Filters): Promise<Room[]> {
  sent++
  for (const listener of listeners) listener()
  await new Promise((resolve) => setTimeout(resolve, 25))
  return ROOMS.filter((room) => room.city === city && room.beds >= guests && room.price >= min && room.price <= max)
}

/** For the counter on the page. */
export const traffic = {
  count: () => sent,
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => void listeners.delete(listener)
  },
}
