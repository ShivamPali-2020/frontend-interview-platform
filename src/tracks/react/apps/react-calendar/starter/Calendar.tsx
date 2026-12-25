const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

// TODO: the days of the month, choosing a stay, and book() from ./api
export function Calendar() {
  return (
    <section>
      <h2 className="mb-3 font-semibold">December 2026</h2>
      <div role="grid" aria-label="December 2026">
        <div role="row" className="grid grid-cols-7 text-center text-sm text-gray-500">
          {WEEKDAYS.map((name) => <span key={name} role="columnheader">{name}</span>)}
        </div>
      </div>
      <p role="status" className="my-4">Choose the day you arrive</p>
    </section>
  )
}
