import { lazy } from 'react'
import type { Kind } from '@/lib/registry'

/** `Page.tsx` is next to it. */
export type PlaygroundBrief = { title: string; order: number; setting: string; minutes: number }

export default {
  title: 'Play with it',
  order: 4,
  about: 'Ideas that you understand best when you can touch them.',
  unit: 'playground',
  verb: 'Play',
  places: () => [{ tab: 'learn' }],
  progress: () => ({ label: 'Any time', started: false, open: true, done: false }),
  Page: lazy(() => import('./Playground')),
} satisfies Kind
