import { rows } from './data'

// TODO: seats to click on, the total, and the rule about seats that stay alone
export default function App() {
  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="mb-6 text-2xl font-semibold">Friday, 8 pm</h1>
      <div className="space-y-2 font-mono">
        {rows.map((row) => <p key={row.name}>{row.name} {row.seats}</p>)}
      </div>
      <p className="mt-6">Choose your seats</p>
    </main>
  )
}
