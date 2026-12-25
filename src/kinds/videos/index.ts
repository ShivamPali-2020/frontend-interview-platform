import { lazy } from 'react'
import type { Saved } from '@/lib/progress'
import type { Card, Kind, Season, Video } from '@/lib/registry'
import type { Role } from '@/lib/roles'
import { secondsOf, thumbnail, videoUrl } from './youtube'

export type SeriesBrief = { title: string; author: string; order: number; setting: string; /** Only if it is not for everybody who learns the topic. */ roles?: Role[]; seasons: Season[] }

/** The videos that count, through all seasons. */
export const courseOf = ({ seasons = [] }: Pick<Card, 'seasons'>) => seasons.flatMap((season) => season.videos).filter((video) => video.ep)

export default {
  title: 'Watch',
  order: 9,
  about: 'Good series from YouTube, with your notes and what you want to see again.',
  unit: 'video',
  verb: 'Watch',
  teaches: true,
  places: () => [{ tab: 'watch' }],
  progress(card: Card, { episodes }: Saved) {
    // The same video can be in two series. You tick it once.
    const watched = (v: Video) => episodes.some((e) => e.done && e.url === videoUrl(v.id))
    const videos = courseOf(card)
    const seen = videos.filter(watched).length
    const done = seen === videos.length
    return { label: `${seen} of ${videos.length} watched`, started: seen > 0, open: done, done, finished: card.seasons!.flatMap((s) => s.videos).filter(watched).map((v) => v.id) }
  },
  /** The slug of a video is its id at YouTube. */
  step(row, n) {
    const { id, title, length } = courseOf(row)[n - 1]!
    const done = !!row.finished?.includes(id)
    return { ...row, slug: id, path: `${row.path}?v=${id}`, title, setting: `${row.title}, by ${row.author}`, minutes: Math.max(1, Math.round(secondsOf(length) / 60)), picture: thumbnail(id), seasons: undefined, label: done ? 'Watched' : 'New', started: false, open: done, done }
  },
  Page: lazy(() => import('./Series')),
} satisfies Kind
