export type Order = { id: number; dish: string; rupees: number }

const DISHES: [string, number][] = [['Rajma chawal', 120], ['Curd rice', 90], ['Paneer thali', 190], ['Dal khichdi', 110], ['Vada pav', 60]]

/** One week of lunches. */
export const orders: Order[] = Array.from({ length: 5000 }, (_, i) => {
  const [dish, rupees] = DISHES[i % DISHES.length]!
  return { id: i + 1, dish, rupees }
})
