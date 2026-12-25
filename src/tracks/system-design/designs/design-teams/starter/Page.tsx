import { useEffect, useState, type ComponentType } from 'react'
import { listen, load, type Part } from './teams'

export function Page() {
  const [parts, setParts] = useState<Part[]>([])
  const [loaded, setLoaded] = useState<ComponentType[]>()

  useEffect(() => listen(setParts), [])
  useEffect(() => {
    // TODO: one part that does not come keeps all others away. And one part that breaks takes all others with it.
    if (parts.length) Promise.all(parts.map(({ name, version }) => load(name, version))).then((all) => setLoaded(all.map((module) => module.default)))
  }, [parts])

  if (!loaded) return <p>Loading the page…</p>
  return (
    <div className="grid grid-cols-2 gap-4">
      {loaded.map((Content, i) => (
        <section key={parts[i]!.name} aria-label={parts[i]!.name} className="min-h-32 rounded-xl border border-gray-300 p-4">
          <Content />
        </section>
      ))}
    </div>
  )
}
