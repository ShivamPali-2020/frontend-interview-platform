import { lazy } from 'react'
import type { Saved } from '@/lib/progress'
import type { Card, Kind, Season } from '@/lib/registry'
import { videoUrl } from './youtube'

export type SeriesBrief = { title: string; author: string; order: number; setting: string; seasons: Season[] }

export default {
  title: 'Watch',
  order: 9,
  about: 'Good series from YouTube, with your notes and what you want to see again.',
  unit: 'video',
  verb: 'Watch',
  progress({ seasons = [] }: Card, { episodes }: Saved) {
    const videos = seasons.flatMap((s) => s.videos).filter((v) => v.ep)
    const seen = videos.filter((v) => episodes.some((e) => e.done && e.url === videoUrl(v.id))).length
    const done = seen === videos.length
    return { label: `${seen} of ${videos.length} watched`, started: seen > 0, open: done, done }
  },
  Page: lazy(() => import('./Series')),
} satisfies Kind
