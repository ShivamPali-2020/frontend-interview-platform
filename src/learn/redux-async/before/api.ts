export type Order = { id: number; dish: string; done: boolean }

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
let calls = 0

/** The server restarts every morning, so the first request of the day fails. */
export async function fetchOrders(): Promise<Order[]> {
  console.log('GET /orders')
  await wait(800)
  if (++calls === 1) throw new Error('503 Service Unavailable')
  return [
    { id: 1, dish: 'Paneer thali', done: false },
    { id: 2, dish: 'Rajma chawal', done: true },
    { id: 3, dish: 'Idli sambar', done: false },
  ]
}
