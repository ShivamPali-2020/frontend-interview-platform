const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export type City = { name: string; deadline: string }
export type Dish = { id: number; name: string; veg: boolean }

const cities: Record<string, City> = {
  pune: { name: 'Pune', deadline: '10:30' },
  mumbai: { name: 'Mumbai', deadline: '10:00' },
}
const dishes: Dish[] = [
  { id: 1, name: 'Paneer thali', veg: true },
  { id: 2, name: 'Butter chicken', veg: false },
  { id: 3, name: 'Idli sambar', veg: true },
]

export async function fetchCity(city: string) {
  console.log('→ asks for the city')
  await wait(700)
  console.log('← the city is here')
  return cities[city]!
}

export async function fetchDishes(city: string) {
  console.log('→ asks for the dishes')
  await wait(700)
  console.log('← the dishes are here')
  return dishes
}
