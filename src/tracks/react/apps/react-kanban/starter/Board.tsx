import { cards, COLUMNS } from './data'

// TODO: moving cards, and moveCard() from ./api
export function Board() {
  return (
    <div className="grid grid-cols-3 gap-4">
      {COLUMNS.map((column) => (
        <section key={column} className="rounded-xl bg-gray-100 p-3">
          <h2 className="mb-3 font-semibold">{column}</h2>
          <ul aria-label={column} className="min-h-40 space-y-2">
            {cards.filter((card) => card.column === column).map((card) => (
              <li key={card.id} className="rounded-lg bg-white p-3 shadow-sm">{card.title}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
