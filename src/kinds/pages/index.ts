import { lazy } from 'react'
import type { AppBrief } from '@/kinds/apps'
import { solving } from '@/lib/progress'
import type { Kind } from '@/lib/registry'
import { byLevel } from '@/lib/tabs'

/** `starter/` with `page.html` and `styles.css`, `solution/styles.css` and `tests.js` are next to it. Only the CSS can be changed. */
export type PageBrief = AppBrief & { locked: ['page.html'] }

export default {
  title: 'Repair it',
  order: 3,
  about: 'Pages with a complaint. You change the CSS and see the page at once. The checks measure what the browser really draws.',
  unit: 'page',
  verb: 'Repair',
  places: byLevel,
  progress: solving,
  Page: lazy(() => import('../apps/Build')),
} satisfies Kind
