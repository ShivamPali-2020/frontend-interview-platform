import { lazy } from 'react'
import type { Saved } from '@/lib/progress'
import type { Card, Kind } from '@/lib/registry'
import type { Block } from '@/lib/teaching'
import type { Visual } from './visuals'

/** `a` is Markdown. `more` stands below the question, such as the code that it is about. */
export type Question = { level: 'Core' | 'Senior' | 'Advanced'; q: string; a: string; more?: string }

/**
 * Picture, practice and interview of one chapter. `learn.md` teaches, and the lab is in `before/`, `after/` and `check.js`.
 * `[[slug]]` in a text becomes a link: "chapter [[forms]]" is read as "chapter 10".
 */
export type ChapterBrief = {
  /** Counts from 1, in the order of `parts` in `track.ts`. */
  part: number
  /** Counts from 1 inside the part. The app works out the number of the chapter. */
  order: number
  /** The title of the practice. The chapter itself is called like the first line of `learn.md`. */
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
  /** Slugs of problems and apps that use the idea. */
  practice: string[]
  /** Official pages on the same topic, as paths of `docs.ts`. */
  docs: string[]
}

export default {
  title: 'Chapters',
  order: 1,
  about: 'The idea first, with examples that run. Then a real problem, and then the interview questions.',
  unit: 'chapter',
  verb: 'Read',
  teaches: true,
  places: () => [{ tab: 'learn' }],
  progress({ slug }: Card, { lessons }: Saved) {
    const lesson = lessons.find((l) => l.slug === slug)
    const done = !!lesson?.doneAt
    return { label: done ? 'Finished' : lesson ? 'Reading' : 'New', started: !!lesson, open: done, done }
  },
  Page: lazy(() => import('./Chapter')),
} satisfies Kind
