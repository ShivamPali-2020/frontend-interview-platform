import { CodeFields } from './CodeFields'

export default function App() {
  return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="text-2xl font-semibold">Is it you?</h1>
      <p className="mt-2 mb-6 text-gray-600">We have sent six digits to your phone.</p>
      <CodeFields />
    </main>
  )
}
