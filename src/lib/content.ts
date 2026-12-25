import type { Card } from './registry'

/** Several files of code, by their path. */
export type Files = Record<string, string>

const briefs = import.meta.glob('/src/tracks/*/*/*/brief.ts', { import: 'default' })
const texts = import.meta.glob<string>(['/src/tracks/*/*/*/*.{js,md}', '/src/tracks/*/*/*/{starter,solution,before,after}/**/*.{ts,tsx,js,css,html}'], { query: '?raw', import: 'default' })

/** Everything in the folder of an exercise. Each part loads when it is asked for. */
export function folderOf({ track, kind, slug }: Pick<Card, 'track' | 'kind' | 'slug'>) {
  const base = `/src/tracks/${track}/${kind}/${slug}/`
  return {
    brief: <T>() => briefs[`${base}brief.ts`]!() as Promise<T>,
    text: async (name: string) => (await texts[base + name]?.()) ?? '',
    async files(folder: string): Promise<Files> {
      const prefix = `${base}${folder}/`
      const found = Object.entries(texts).filter(([path]) => path.startsWith(prefix))
      return Object.fromEntries(await Promise.all(found.map(async ([path, load]) => [path.slice(prefix.length), await load()] as const)))
    },
  }
}

/** Remembers what `load` returned for each exercise, so that a page can wait for it with `use`. */
export function perCard<T>(load: (card: Card) => Promise<T>) {
  const loaded = new Map<string, Promise<T>>()
  return (card: Card) => {
    const known = loaded.get(card.path)
    if (known) return known
    const loading = load(card)
    loaded.set(card.path, loading)
    // After a lost connection, the next visit tries again.
    loading.catch(() => loaded.delete(card.path))
    return loading
  }
}
