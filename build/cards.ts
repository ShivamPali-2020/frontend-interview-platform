import { readFileSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import type { Plugin } from 'vite'

const FOLDER = /\/src\/tracks\/([^/]+)\/([^/]+)\/([^/]+)\/brief\.ts$/

/** Node can read TypeScript itself. The time in the address makes it read a changed file again. */
const read = async (file: string) => (await import(`${pathToFileURL(file).href}?${statSync(file).mtimeMs}`)) as Record<string, any>

/**
 * `brief.ts?card` is only what a list shows about an exercise: title, level, minutes. The whole text loads when you open it.
 * `card.ts` of each kind says what belongs on the card.
 */
export function cards(): Plugin {
  return {
    name: 'cards',
    async load(id) {
      const [file = '', query] = id.split('?')
      const [, track, kind, slug] = FOLDER.exec(file) ?? []
      if (query !== 'card' || !kind) return
      const maker = resolve(dirname(file), '../../../../kinds', kind, 'card.ts')
      this.addWatchFile(maker)
      const [{ default: brief }, { card }] = await Promise.all([read(file), read(maker)])
      const text = (name: string) => readFileSync(join(dirname(file), name), 'utf8')
      return `export default ${JSON.stringify({ track, kind, slug, path: `/${track}/${kind}/${slug}`, ...card(brief, text) })}`
    },
  }
}
