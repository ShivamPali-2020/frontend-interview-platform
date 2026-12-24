/** Shared by JavaScript missions and React assignments. */
export type CaseBrief = {
  order: number
  title: string
  setting: string
  difficulty: 'Refresher' | 'Intermediate' | 'Advanced'
  minutes: number
  concepts: string[]
  story: string[]
  problem: string
  requirements: string[]
  constraints: string[]
  edgeCases: string[]
  twist: { story: string; requirements: string[] }
  discovery: string[]
  tradeoffs: string[]
  production: string[]
  interview: string[]
}

export type Brief = CaseBrief & {
  /** Names the solution must define. */
  exports: string[]
  api: string
  example: string
}

export type Mission = Brief & { slug: string; starter: string; tests: string; solution: string }

const briefs = import.meta.glob<Brief>('./*/brief.ts', { eager: true, import: 'default' })
const sources = import.meta.glob<string>('./*/*.js', { eager: true, query: '?raw', import: 'default' })

export const missions: Mission[] = Object.entries(briefs)
  .map(([path, brief]) => {
    const slug = path.split('/')[1]!
    const source = (file: string) => sources[`./${slug}/${file}.js`]!
    return { ...brief, slug, starter: source('starter'), tests: source('tests'), solution: source('solution') }
  })
  .sort((a, b) => a.order - b.order)
