export type Order = { id: number; dish: string; customer: string; rupees: number; at: Date }

const DISHES: [string, number][] = [['Rajma chawal', 120], ['Curd rice', 90], ['Paneer thali', 190], ['Dal khichdi', 110], ['Vada pav', 60]]
const CUSTOMERS = ['Asha', 'Ravi', 'Farhan', 'Imran', 'Lata', 'Joseph', 'Neha']

/** A thousand orders between nine and half past eleven. */
export const orders: Order[] = Array.from({ length: 1000 }, (_, i) => {
  const [dish, rupees] = DISHES[i % DISHES.length]!
  return { id: i + 1, dish, rupees, customer: CUSTOMERS[i % CUSTOMERS.length]!, at: new Date(Date.UTC(2026, 10, 2, 3, 30, i * 9)) }
})
