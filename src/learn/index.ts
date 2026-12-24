import type { Files } from '../react-lab'
import { parseTeaching, type Block, type Teaching } from './teaching'
import type { Visual } from './visuals'

export type Question = { level: 'Core' | 'Senior'; q: string; a: string }

/** Picture, practice and interview of one chapter. `learn.md` teaches, and the lab is in `before/`, `after/` and `check.js`. */
export type LessonText = {
  part: 1 | 2 | 3 | 4 | 5 | 6
  order: number
  title: string
  setting: string
  /** Time for the practice, without the lesson. */
  minutes: number
  concepts: string[]
  story: Block[]
  /** What to do in the lab to feel the problem. */
  observe: string[]
  predict: { question: string; options: string[]; answer: number; why: string }
  discovery: Block[]
  visual: Visual
  /** What to change in the lab before looking at the fix. */
  challenge: string
  fix: Block[]
  twist?: { story: string; answer: Block[] }
  practices: { do: string[]; avoid: string[] }
  /** What a senior engineer weighs up. */
  review: string[]
  questions: Question[]
  /** Slugs of missions and assignments that use the idea. */
  practice: string[]
  /** Official pages on the same topic, as paths of `docs.ts`. */
  docs: string[]
}
export type Lesson = LessonText & Teaching & { slug: string; markdown: string }

export const parts = [
  { title: 'Thinking in React', stage: 'Two people, one file, forty lunches a day.' },
  { title: 'State that scales', stage: 'Five people. A cart, a checkout and the first angry customer.' },
  { title: 'The outside world', stage: 'Eight people. Live kitchens, slow networks, riders on the road.' },
  { title: 'Speed and safety', stage: 'Fourteen people. Two thousand dishes, old phones and one very public crash.' },
  { title: 'Architecture', stage: 'Forty people, twelve of them frontend developers, in one repository.' },
  { title: 'The wider toolbox', stage: 'Three cities, many pages, and libraries that the whole industry uses.' },
]

const texts = import.meta.glob<LessonText>('./*/lesson.ts', { eager: true, import: 'default' })

const teaching = import.meta.glob<string>('./*/learn.md', { eager: true, query: '?raw', import: 'default' })

export const lessons: Lesson[] = Object.entries(texts)
  .map(([path, text]) => {
    const slug = path.split('/')[1]!
    const markdown = teaching[`./${slug}/learn.md`] ?? ''
    // The chapter gives the time for its practice. Reading the lesson comes on top, at 180 words a minute.
    const minutes = text.minutes + Math.round(markdown.split(/\s+/).length / 180)
    return { ...text, ...parseTeaching(markdown), slug, markdown, minutes }
  })
  .sort((a, b) => a.order - b.order)

const sources = import.meta.glob<string>('./*/{before,after}/**/*', { query: '?raw', import: 'default' })
const checks = import.meta.glob<string>('./*/check.js', { query: '?raw', import: 'default' })

export type Lab = { before: Files; after: Files; check?: string }

/** Loads the code of one chapter only. */
export async function loadLab(slug: string): Promise<Lab> {
  const folder = async (name: string): Promise<Files> => {
    const prefix = `./${slug}/${name}/`
    const found = Object.entries(sources).filter(([path]) => path.startsWith(prefix))
    return Object.fromEntries(await Promise.all(found.map(async ([path, load]) => [path.slice(prefix.length), await load()] as const)))
  }
  const [before, after, check] = await Promise.all([folder('before'), folder('after'), checks[`./${slug}/check.js`]?.()])
  return { before, after, check }
}
