import { Match } from './Match'

export default function App() {
  return (
    <main className="mx-auto max-w-xl space-y-4 p-6">
      <h1 className="text-2xl font-semibold">Pune against Nagpur, live</h1>
      <Match />
      <p className="text-sm text-gray-600">You are on a train. Every half a minute, it goes through a tunnel.</p>
    </main>
  )
}
