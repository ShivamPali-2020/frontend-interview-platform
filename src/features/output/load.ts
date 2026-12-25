import type { Files } from '@/lib/content'
import { outputOf } from '@/lib/output'
import { cardOf } from '@/lib/registry'
import { isStep } from '@/lib/teaching'

type Common = {
  /** The title. Your answer is saved under it. */
  q: string
  /** The idea that it is about. */
  group: string
  /** What to ask before it has run, if the title gives too much away. */
  ask?: string
  /** Where one can read more. */
  more: { title: string; to: string }
  why: string
  files: Files
}
/** What does the console say? `lines` are what it really says, `choices` are these lines and some that never appear. */
export type Prints = Common & { lines: string[]; choices: string[] }
/** What does the browser draw? One look is the page itself. The others have some more CSS, and look like common mistakes. `proof` is only true for the right one. */
export type Draws = Common & { looks: { say: string; css: string }[]; right: string; proof: string }
export type Puzzle = Prints | Draws

/** The same thing happens again and again. */
export const ON = '…'
/** A place where nothing appears, so that the number of places gives nothing away. */
export const NOTHING = '(nothing)'
/** A line that stands there from the beginning. All others are for you to find. */
export const isGiven = (line: string) => line === ON || (isStep(line) && line !== NOTHING)

/** The title, a link, and sometimes a question. */
const FRONT = /^(.+)\n+(?:\[\[(.+?)\]\]|\[(.+?)\]\((.+?)\))\n*([^]*)$/
/** The code and what comes out of it. The first sentence after that begins the explanation, which can have code of its own. */
const FACTS = /^((?:```(?:js|tsx|html|css|console|traps|right|wrong)\b[^]*?\n```\s*)+)([^]+)$/
const BLOCK = /^```(\w+) ?(.*)\n([^]*?)\n?```$/gm

/** Reads `output.md`: `# Idea`, `## Title`, a link, sometimes a question, the code, what comes out of it, and why. */
export const parseOutput = (markdown: string): Puzzle[] =>
  markdown.split(/^# /m).slice(1).flatMap((part) => {
    const [group = '', ...sections] = part.split(/^## /m)
    return sections.map((section): Puzzle => {
      const start = section.search(/^```/m)
      const [, q = '', slug, title = '', to = '', ask = ''] = FRONT.exec(section.slice(0, start)) ?? []
      const [, facts = '', why = ''] = FACTS.exec(section.slice(start)) ?? []
      if (!q || !why) throw new Error(`output.md does not make sense at “${section.split('\n')[0]}”`)
      const card = cardOf(slug)
      const more = card ? { title: card.part ? `Chapter ${card.order}: ${card.title}` : card.title, to: card.path } : { title, to }
      const blocks = [...facts.matchAll(BLOCK)].map(([, kind, say = '', text = '']) => ({ kind, say, text }))
      const textOf = (name: string) => blocks.find(({ kind }) => kind === name)?.text ?? ''
      const common = { q, group: group.trim(), ask: ask.trim() || undefined, more, why: why.trim() }

      const right = blocks.find(({ kind }) => kind === 'right')
      // In the order of the alphabet, so that the place gives nothing away.
      if (right) {
        const looks = blocks.filter(({ kind }) => kind === 'wrong').map(({ say, text }) => ({ say, css: text }))
        return { ...common, files: { 'page.html': textOf('html'), 'styles.css': textOf('css') }, looks: [...looks, { say: right.say, css: '' }].toSorted((a, b) => a.say.localeCompare(b.say, 'en', { numeric: true })), right: right.say, proof: right.text }
      }
      const lines = textOf('console').split('\n')
      const choices = [...new Set([...lines.filter((line) => !isGiven(line)), ...textOf('traps').split('\n')])].filter(Boolean)
      // What imports something is a module. Everything else is a script as on any page.
      const file = textOf('tsx') ? 'App.tsx' : /^import /m.test(textOf('js')) ? 'index.js' : 'script.js'
      return { ...common, files: { [file]: textOf('tsx') || textOf('js') }, lines, choices: choices.toSorted((a, b) => Number(a === NOTHING) - Number(b === NOTHING) || a.localeCompare(b, 'en', { numeric: true })) }
    })
  })

const loaded = new Map<string, Promise<Puzzle[]>>()
/** The questions of a topic. They load once. */
export function loadOutput(track: string) {
  const known = loaded.get(track)
  if (known) return known
  const loading = outputOf(track)!().then(parseOutput)
  loaded.set(track, loading)
  loading.catch(() => loaded.delete(track))
  return loading
}
