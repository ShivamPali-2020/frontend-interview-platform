import { useEffect, useState } from 'react'
import { Remote } from './Remote'
import { listen, report, type Part } from './teams'

export function Page() {
  const [parts, setParts] = useState<Part[]>([])
  useEffect(() => listen(setParts), [])
  return (
    <div className="grid grid-cols-2 gap-4">
      {parts.map((part) => (
        <section key={part.name} aria-label={part.name} className="min-h-32 rounded-xl border border-gray-300 p-4">
          {/* Another version begins with a clean slate. All other places do not even notice. */}
          <Place key={part.version} {...part} />
        </section>
      ))}
    </div>
  )
}

/** The place of one part. It goes from one version to the next until one works. */
function Place({ name, version, stable }: Part) {
  const versions = [...new Set([version, stable])]
  const [at, setAt] = useState(0)
  const current = versions[at]

  if (!current) {
    return (
      <div className="space-y-2 text-sm">
        <p>{name} is not available right now.</p>
        <button onClick={() => setAt(0)} className="rounded-lg border border-gray-400 px-3 py-1.5">Try again</button>
      </div>
    )
  }
  function next(reason: 'missing' | 'late' | 'broken') {
    report({ name, version: current!, reason })
    setAt(at + 1)
  }
  return <Remote key={at} name={name} version={current} onProblem={next} />
}
