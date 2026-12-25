import { Editor } from './Editor'

export default function App() {
  return (
    <main className="mx-auto max-w-xl space-y-6 p-6">
      <h1 className="text-2xl font-semibold">Tomorrow, page one</h1>
      <Editor person="Meera" />
      <Editor person="Kabir" />
      <p className="text-sm text-gray-600">Two desks. What one of them writes needs up to two seconds to the other.</p>
    </main>
  )
}
