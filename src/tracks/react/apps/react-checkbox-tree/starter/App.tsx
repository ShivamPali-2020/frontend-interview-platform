import { hospital } from './data'

// TODO: opening groups, half ticked boxes, and a number that is right
export default function App() {
  return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="text-2xl font-semibold">Card of a nurse</h1>
      <p className="mt-1 mb-6 text-gray-600">0 of 0 doors</p>
      <ul className="space-y-2">
        {hospital.map((place) => (
          <li key={place.id}>
            <label className="flex items-center gap-2"><input type="checkbox" />{place.name}</label>
          </li>
        ))}
      </ul>
    </main>
  )
}
