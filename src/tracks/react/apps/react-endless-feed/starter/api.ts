export type Parcel = { id: string; city: string }

const CITIES = ['Pune', 'Jaipur', 'Kochi', 'Delhi', 'Surat', 'Mysuru', 'Bhopal', 'Chennai']
const PAGE = 100
const LAST = 20_000

const parcel = (number: number): Parcel => ({ id: `P${number}`, city: CITIES[(number * 7) % CITIES.length]! })

/** A page of parcels, the newest first. Sometimes it fails. */
export async function loadParcels(cursor?: string): Promise<{ parcels: Parcel[]; next?: string }> {
  await new Promise((resolve) => setTimeout(resolve, 300 + Math.random() * 500))
  if (Math.random() < 0.1) throw new Error('Could not load')
  const first = cursor ? Number(cursor) : LAST
  const parcels = Array.from({ length: Math.min(PAGE, first) }, (_, i) => parcel(first - i))
  return { parcels, next: first > PAGE ? String(first - PAGE) : undefined }
}

let newest = LAST

/** Calls `listener` for each parcel that comes in, and gives back a function that ends it. */
export function onArrival(listener: (parcel: Parcel) => void) {
  const timer = setInterval(() => listener(parcel(++newest)), 4000)
  return () => clearInterval(timer)
}
