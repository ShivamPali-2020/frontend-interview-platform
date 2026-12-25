import { lazy } from 'react'
import type { CaseBrief } from '@/lab/useCase'
import { solving } from '@/lib/progress'
import type { Kind } from '@/lib/registry'
import { byLevel } from '@/lib/tabs'

/** `starter/`, `solution/` and `tests.js` are next to it. */
export type AppBrief = CaseBrief & {
  /** What the checks look for: roles, labels and texts, or for a page the classes and what they measure. Everything they rely on must be listed. */
  screen: string[]
  /** Starter files that cannot be edited. The checks may replace what they export. */
  locked: string[]
}

export default {
  title: 'Build it',
  order: 3,
  about: 'Small apps with several files, as in a machine coding round. The app runs while you type.',
  unit: 'app',
  verb: 'Build',
  places: byLevel,
  progress: solving,
  Page: lazy(() => import('./Build')),
} satisfies Kind
