import { Chat } from './Chat'

export default function App() {
  return (
    <main className="mx-auto flex h-screen max-w-lg flex-col p-6">
      <h1 className="mb-4 text-2xl font-semibold">Where do you want to go?</h1>
      <Chat />
    </main>
  )
}
