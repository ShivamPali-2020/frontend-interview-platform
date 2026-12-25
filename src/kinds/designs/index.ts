import { lazy } from 'react'
import type { Picture } from '@/design/Diagram'
import type { AppBrief } from '@/kinds/apps'
import type { Question } from '@/kinds/chapters'
import type { LessonProgress } from '@/lib/db'
import { solving, type Saved } from '@/lib/progress'
import type { Card, Kind } from '@/lib/registry'

/** What you do in a design, one after the other. The first one of all has nothing to build. */
export const STOPS = ['Learn', 'Simulate', 'Build', 'Draw', 'Interview'] as const
export type Stop = (typeof STOPS)[number]

/**
 * `learn.md` teaches, `simulate.ts` and `Stage.tsx` are the simulator, and `starter/`, `solution/` and `tests.js` belong to `build`.
 * The first line of `learn.md` is the title.
 */
export type DesignBrief = {
  order: number
  setting: string
  difficulty: NonNullable<Card['difficulty']>
  concepts: string[]
  /** The whole design. It stands in the lesson, and it is the strong board in "Draw". */
  plan: Picture
  /** The hard part, as a small app. */
  build?: Omit<AppBrief, 'order' | 'setting' | 'difficulty' | 'concepts'>
  drawing: {
    task: string
    /** Questions that lead to what belongs on the board. `words` is a pattern: once it is on the board, the question is answered. */
    checklist: { ask: string; words: string; why: string }[]
  }
  questions: Question[]
  /** The problem for the mock interview, as a product manager would tell it. It must not say what to ask about. */
  call: string
  /** Videos of a series about the same ideas, by their id. */
  videos: string[]
}

/** Which stops you have been to. */
export function visited(card: Card, saved: Saved): Stop[] {
  const lesson: Partial<LessonProgress> = saved.lessons.find((l) => l.slug === card.slug) ?? {}
  const done: Record<Stop, boolean> = { Learn: !!lesson.learned, Simulate: !!lesson.simulated, Build: solving(card, saved).done, Draw: !!lesson.drawn, Interview: !!lesson.doneAt }
  return (card.stops as Stop[]).filter((stop) => done[stop])
}

export default {
  title: 'Design it',
  order: 1,
  about: 'One big frontend at a time. Learn the ideas, break a model of it, build the hard part, draw it, and defend it.',
  unit: 'design',
  verb: 'Design',
  progress(card, saved) {
    const { started, due } = solving(card, saved)
    const count = visited(card, saved).length
    const done = count === card.stops!.length
    const label = due ? 'Due for revision' : done ? 'Finished' : count ? `${count} of ${card.stops!.length} steps` : 'New'
    return { label, started: started || saved.lessons.some((l) => l.slug === card.slug), open: done, done, due }
  },
  Page: lazy(() => import('./Design')),
} satisfies Kind
