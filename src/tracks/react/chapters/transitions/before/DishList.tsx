const kinds = ['biryani', 'thali', 'dal', 'paneer', 'dosa']
const dishes = Array.from({ length: 1000 }, (_, i) => `Dish ${i + 1}, ${kinds[i % kinds.length]}`)

function Row({ name }: { name: string }) {
  const end = performance.now() + 0.25 // an old phone
  while (performance.now() < end);
  return <p>{name}</p>
}

export function DishList({ query }: { query: string }) {
  const found = dishes.filter((dish) => dish.toLowerCase().includes(query.toLowerCase()))
  return (
    <>
      <h2>{found.length} dishes</h2>
      {found.map((name) => <Row key={name} name={name} />)}
    </>
  )
}
