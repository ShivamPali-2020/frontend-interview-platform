export default function App() {
  return (
    <main className="grid gap-8 p-6 md:grid-cols-2">
      <section aria-label="Builder">
        <h1 className="mb-4 text-xl font-semibold">Builder</h1>
        {/* TODO: add, edit, move and remove questions */}
      </section>
      <section aria-label="Preview">
        <h2 className="mb-4 text-xl font-semibold">Preview</h2>
        {/* TODO: the form that people will fill in */}
      </section>
    </main>
  )
}
