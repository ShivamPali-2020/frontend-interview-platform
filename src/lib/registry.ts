import type { ComponentType, LazyExoticComponent } from 'react'
import type { Progress, Saved } from './progress'
import type { Role } from './roles'
import type { Place, Tab } from './tabs'
import type { Row } from './useProgress'

/** A topic, such as React. `src/tracks/<track>/track.ts` */
export type Track = {
  title: string
  order: number
  /** Who needs it. */
  roles: Role[]
  /** The colour of its sticky notes. */
  colour: Colour
  /** What you can do after it, in one sentence. */
  promise: string
  /** A drawing in ink: the `d` of each line, on 200 by 110. */
  doodle: string[]
  /** The chapters of a long course come in parts. `stage` says where the story is. */
  parts?: { title: string; stage: string }[]
  /** Good pages elsewhere, for one of the tabs. */
  resources?: Resource[]
  /** What will be there. Such a topic is not ready: everybody sees it in the row, in grey, and its page says what is coming. */
  soon?: string[]
}
/** `to` is a page of this app, or a whole address. */
export type Resource = { tab: Tab; title: string; about: string; to: string }
export type Colour = 'yellow' | 'blue' | 'pink' | 'green' | 'violet' | 'orange' | 'teal'

/** A type of exercise, such as problems. `src/kinds/<kind>/index.ts` */
export type Kind = {
  title: string
  /** The position on the page of a track. */
  order: number
  /** One sentence below the title. */
  about: string
  /** What one of them is called, for counting. */
  unit: string
  /** What the button says: Solve, Read, Watch. */
  verb: string
  /** The tabs of its topic where it appears. */
  places: (card: Card) => Place[]
  /** How far you are. */
  progress: (card: Card, saved: Saved) => Progress
  /** It teaches. In a path, it is a line of a list, and stands before what you do. */
  teaches?: boolean
  /** For a kind that is many steps of a path: video `n` of a series. */
  step?: (row: Row, n: number) => Row
  Page: LazyExoticComponent<ComponentType<{ card: Card }>>
}

/** What a list knows about an exercise. `src/tracks/<track>/<kind>/<slug>/` holds the rest, and `content.ts` loads it. */
export type Card = {
  track: string
  kind: string
  slug: string
  /** Its address. */
  path: string
  title: string
  /** The number in its list. */
  order: number
  /** Only if it is not for everybody who learns the topic. */
  roles?: Role[]
  /** One sentence about it, where there are no `concepts` to show. */
  setting?: string
  difficulty?: 'Refresher' | 'Intermediate' | 'Advanced'
  minutes?: number
  concepts?: string[]
  part?: number
  /** Chapters: the title of the practice, and the official pages. */
  practiceTitle?: string
  docs?: string[]
  /** Questions for the drill. */
  questionCount?: number
  /** Designs and concepts: the stops on the way through one, from "Learn" to "Interview". */
  stops?: string[]
  /** A photo for its note, if it has no `scene.tsx`. */
  picture?: string
  /** Series of videos. */
  author?: string
  seasons?: Season[]
}
/** `ep` is missing for extras, which do not count. `language` is there if it is not English. */
export type Video = { id: string; title: string; length: string; ep?: number; language?: string }
export type Season = { title: string; playlist: string; videos: Video[] }

/** The files of a glob, by the name of their folder, in order. */
function byFolder<T extends { order: number }>(files: Record<string, T>) {
  const all = Object.entries(files).map(([path, file]) => [path.split('/').at(-2)!, file] as const)
  return Object.fromEntries(all.toSorted(([, a], [, b]) => a.order - b.order)) as Record<string, T>
}

export const tracks = byFolder(import.meta.glob<Track>('/src/tracks/*/track.ts', { eager: true, import: 'default' }))
export const kinds = byFolder(import.meta.glob<Kind>('/src/kinds/*/index.ts', { eager: true, import: 'default' }))

const position = ({ track, kind, part = 0, order }: Card) => tracks[track]!.order * 1e6 + kinds[kind]!.order * 1e4 + part * 100 + order
const sorted = Object.values(import.meta.glob<Card>('/src/tracks/*/*/*/brief.ts', { eager: true, query: '?card', import: 'default' })).toSorted((a, b) => position(a) - position(b))
/** A chapter counts inside its part, so that a new one only moves its neighbours. Its card gets the number in the whole course. */
export const cards = sorted.map((card) => (card.part ? { ...card, order: 1 + sorted.filter((c) => c.kind === card.kind && c.track === card.track).indexOf(card) } : card))

/** Slugs are unique, because your progress is saved by them. */
export const cardOf = (slug?: string) => cards.find((card) => card.slug === slug)
export const cardsOf = (kind: string, track?: string) => cards.filter((card) => card.kind === kind && (!track || card.track === track))
