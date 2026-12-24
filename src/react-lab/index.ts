import type { CaseBrief } from '../missions'

export type Files = Record<string, string>
export type ReactBrief = CaseBrief & {
  /** Roles, labels and texts the checks look for. Everything they rely on must be listed. */
  screen: string[]
  /** Starter files that cannot be edited. The checks may replace what they export. */
  locked: string[]
}
export type Assignment = ReactBrief & { slug: string; starter: Files; solution: Files; tests: string }

const briefs = import.meta.glob<ReactBrief>('./*/brief.ts', { eager: true, import: 'default' })
const tests = import.meta.glob<string>('./*/tests.js', { eager: true, query: '?raw', import: 'default' })
const code = import.meta.glob<string>('./*/{starter,solution}/**/*.{ts,tsx}', { eager: true, query: '?raw', import: 'default' })

function filesIn(folder: string): Files {
  return Object.fromEntries(
    Object.entries(code)
      .filter(([path]) => path.startsWith(folder))
      .map(([path, source]) => [path.slice(folder.length), source]),
  )
}

export const assignments: Assignment[] = Object.entries(briefs)
  .map(([path, brief]) => {
    const slug = path.split('/')[1]!
    const starter = filesIn(`./${slug}/starter/`)
    const solution = filesIn(`./${slug}/solution/`)
    // In the repository these re-export the starter version, so that types resolve.
    for (const file of brief.locked) solution[file] = starter[file]!
    return { ...brief, slug, starter, solution, tests: tests[`./${slug}/tests.js`]! }
  })
  .sort((a, b) => a.order - b.order)
