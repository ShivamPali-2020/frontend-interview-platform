const dishes = Array.from({ length: 300 }, (_, i) => `Dish ${i + 1}`)

/** Pretends to be a dish with a photo, a price and a rating, on an old phone. */
function Dish({ name }: { name: string }) {
  const end = performance.now() + 0.4
  while (performance.now() < end);
  return <li>{name}</li>
}

export function Menu() {
  console.log('Menu renders 300 dishes')
  return <ul>{dishes.map((name) => <Dish key={name} name={name} />)}</ul>
}
