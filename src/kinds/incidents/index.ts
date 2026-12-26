import { lazy } from 'react'
import type { AppBrief } from '@/kinds/apps'
import type { Question } from '@/kinds/chapters'
import { solving } from '@/lib/progress'
import type { Kind } from '@/lib/registry'
import { byLevel } from '@/lib/tabs'

/**
 * Something is broken for real people. The files are those of an app: `starter/` is what runs at the moment, and `problem` says how
 * to make it happen. The twist is what happens after the repair.
 */
export type IncidentBrief = AppBrief & {
  /** What people write, in this order. The first one complains. */
  reports: { who: string; at: string; says: string }[]
  /** What the machines have seen. Each line is `time LEVEL text`. */
  log: string[]
  /** What it could have been. `why` says what the messages, the log and the code tell about it. */
  suspects: { name: string; why: string; guilty?: true }[]
  /** For afterwards: what stops it next time? The answer is saved by the question, so no two are the same. */
  report: Question
}

export default {
  title: 'Find out why',
  order: 5,
  about: 'Something is broken for real people. You have their messages, the log and the code. Make it happen yourself, say what it was, repair it, and write down how it never comes back.',
  unit: 'incident',
  verb: 'Investigate',
  places: byLevel,
  progress: solving,
  Page: lazy(() => import('./Incident')),
} satisfies Kind
