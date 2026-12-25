import { lazy } from 'react'
import type { Saved } from '@/lib/progress'
import type { Card, Kind } from '@/lib/registry'

/** `Page.tsx` is next to it, and calls `onDone` when somebody has seen the idea. */
export type PlaygroundBrief = { title: string; order: number; setting: string; minutes: number }

export default {
  title: 'Play with it',
  order: 4,
  about: 'Ideas that you understand best when you can touch them.',
  unit: 'playground',
  verb: 'Play',
  places: () => [{ tab: 'learn' }],
  progress({ slug }: Card, { lessons }: Saved) {
    const done = lessons.some((l) => l.slug === slug && l.doneAt)
    return { label: done ? 'Tried' : 'New', started: false, open: done, done }
  },
  Page: lazy(() => import('./Playground')),
} satisfies Kind
