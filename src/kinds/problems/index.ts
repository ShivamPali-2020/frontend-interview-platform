import { lazy } from 'react'
import type { CaseBrief } from '@/lab/useCase'
import { solving } from '@/lib/progress'
import type { Kind } from '@/lib/registry'
import { byLevel } from '@/lib/tabs'

/** `starter.js`, `tests.js` and `solution.js` are next to it. */
export type ProblemBrief = CaseBrief & {
  /** Names the solution must define. */
  exports: string[]
  api: string
  example: string
}

export default {
  title: 'Problems',
  order: 2,
  about: 'One file of JavaScript, a real situation, and a twist once your first version works.',
  unit: 'problem',
  verb: 'Solve',
  places: byLevel,
  progress: solving,
  Page: lazy(() => import('./Problem')),
} satisfies Kind
