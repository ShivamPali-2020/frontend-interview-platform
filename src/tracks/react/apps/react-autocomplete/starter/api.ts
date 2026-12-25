const CITIES = [
  'Lagos', 'Lahore', 'Leeds', 'Leipzig', 'Lima', 'Lisbon', 'Liverpool', 'Lomé', 'London', 'Londrina', 'Los Angeles', 'Lyon',
  'Madrid', 'Manchester', 'Manila', 'Mexico City', 'Milan', 'Mumbai', 'Munich',
  'Paris', 'Porto', 'Prague', 'Pune', 'Seoul', 'Singapore', 'Stockholm', 'Sydney',
]

/** Slow, moody, and faster for longer texts. Searching for "err" fails. */
export async function searchCities(text: string, signal?: AbortSignal): Promise<string[]> {
  await new Promise((resolve) => setTimeout(resolve, Math.max(200, 1800 - text.length * 350)))
  signal?.throwIfAborted()
  if (text.toLowerCase() === 'err') throw new Error('Service unavailable')
  return CITIES.filter((city) => city.toLowerCase().startsWith(text.toLowerCase()))
}
