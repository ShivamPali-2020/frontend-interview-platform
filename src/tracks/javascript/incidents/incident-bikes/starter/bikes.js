/** What it costs to bring a bike to somebody. */
export const DELIVERY = 500

/** Asks the server for all bikes. The newest one comes first. */
export async function load() {
  await new Promise((resolve) => setTimeout(resolve, 200))
  return [
    { id: 6, name: 'Red city bike', size: 54, price: 8000, since: 'today' },
    { id: 5, name: 'Folding bike', size: 48, price: 11500, since: 'today' },
    { id: 4, name: 'Racing bike', size: 56, price: 24000, since: 'yesterday' },
    { id: 3, name: 'Bike for a child', size: 32, price: 2500, since: 'last week' },
    { id: 2, name: 'Green trekking bike', size: 54, price: 13000, since: 'last week' },
    { id: 1, name: 'Old lady', size: 50, price: 1800, since: 'three weeks ago' },
  ]
}
