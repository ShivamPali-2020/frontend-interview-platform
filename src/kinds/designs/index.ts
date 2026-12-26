import { lazy } from 'react'
import type { Picture } from '@/design/Diagram'
import type { AppBrief } from '@/kinds/apps'
import type { Question } from '@/kinds/chapters'
import type { LessonProgress } from '@/lib/db'
import { solving, type Saved } from '@/lib/progress'
import type { Card, Kind } from '@/lib/registry'
import type { Role } from '@/lib/roles'

/** What you do in a design, one after the other. The first one of all has nothing to build. */
export const STOPS = ['Learn', 'Simulate', 'Build', 'Draw', 'Interview'] as const
export type Stop = (typeof STOPS)[number]

/**
 * `learn.md` teaches, `simulate.ts` and `Stage.tsx` are the simulator, and `starter/`, `solution/` and `tests.js` belong to `build`.
 * The first line of `learn.md` is the title.
 */
export type DesignBrief = {
  order: number
  /** Frontend and backend look at the same product from two sides. */
  roles: Role[]
  setting: string
  difficulty: NonNullable<Card['difficulty']>
  concepts: string[]
  /** The whole design. It stands in the lesson, and it is the strong board in "Draw". */
  plan: Picture
  /** The hard part, as a small app. */
  build?: Omit<AppBrief, 'order' | 'setting' | 'difficulty' | 'concepts'>
  drawing?: {
    task: string
    /** Questions that lead to what belongs on the board. `words` is a pattern: once it is on the board, the question is answered. */
    checklist: { ask: string; words: string; why: string }[]
  }
  questions: Question[]
  /** The problem for the mock interview, as a product manager would tell it. It must not say what to ask about. */
  call?: string
  /** Videos of a series about the same ideas, by their id. */
  videos: string[]
  /** The pages where the facts come from. */
  sources?: [title: string, address: string][]
}

/** Which stops you have been to. */
export function visited(card: Card, saved: Saved): Stop[] {
  const lesson: Partial<LessonProgress> = saved.lessons.find((l) => l.slug === card.slug) ?? {}
  const done: Record<Stop, boolean> = { Learn: !!lesson.learned, Simulate: !!lesson.simulated, Build: solving(card, saved).done, Draw: !!lesson.drawn, Interview: !!lesson.doneAt }
  return (card.stops as Stop[]).filter((stop) => done[stop])
}

export default {
  title: 'Design it',
  order: 2,
  about: 'One big frontend at a time. Learn the ideas, break a model of it, build the hard part, draw it, and defend it.',
  unit: 'design',
  verb: 'Design',
  places({ stops = [] }) {
    const steps = (...names: Stop[]) => names.filter((name) => stops.includes(name))
    return [
      { tab: 'learn', steps: steps('Learn'), title: 'Lessons', about: 'Somebody calls with a problem, and you find the design together, one decision after the other.' },
      ...(stops.includes('Build') ? [{ tab: 'examples' as const, solved: true, title: 'Finished designs', about: 'The finished board of each design, and the code that works. They give away what you practise, so every one of them has a cover.' }] : []),
      { tab: 'practice', steps: steps('Simulate', 'Build'), title: 'Break it, then build it', about: 'Turn the knobs of a model until it breaks. Then write the hard part yourself.' },
      { tab: 'advanced', steps: steps('Draw', 'Interview'), title: 'Draw it, then defend it', about: 'An empty board and a list of questions. Then somebody asks why.' },
    ]
  },
  progress(card, saved) {
    const { started, due } = solving(card, saved)
    const finished = visited(card, saved)
    const count = finished.length
    const done = count === card.stops!.length
    const label = due ? 'Due for revision' : done ? 'Finished' : count ? `${count} of ${card.stops!.length} steps` : 'New'
    return { label, started: started || saved.lessons.some((l) => l.slug === card.slug), open: done, done, due, finished }
  },
  Page: lazy(() => import('./Design')),
} satisfies Kind
