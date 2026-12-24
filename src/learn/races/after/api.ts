const menus: Record<string, { ms: number; dishes: string[] }> = {
  Aundh: { ms: 400, dishes: ['Aundh idli', 'Aundh sambar'] },
  Kothrud: { ms: 2000, dishes: ['Kothrud misal', 'Kothrud thalipeeth'] },
  Baner: { ms: 400, dishes: ['Baner biryani', 'Baner raita'] },
}

export async function fetchMenu(area: string): Promise<string[]> {
  const menu = menus[area]
  await new Promise((resolve) => setTimeout(resolve, menu?.ms ?? 500))
  if (!menu) throw new Error('500')
  return menu.dishes
}
