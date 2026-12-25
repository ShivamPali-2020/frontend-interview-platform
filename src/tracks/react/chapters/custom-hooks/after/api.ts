const delay: Record<string, number> = { Aundh: 300, Kothrud: 2000, Baner: 300 }
const wait = (area: string) => new Promise((resolve) => setTimeout(resolve, delay[area]))

export async function fetchMenu(area: string) {
  await wait(area)
  return [`${area} misal`, `${area} biryani`]
}

export async function fetchRiders(area: string) {
  await wait(area)
  return [`Sana from ${area}`, `Vikram from ${area}`]
}
