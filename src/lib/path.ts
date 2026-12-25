import { kinds } from './registry'
import type { Row } from './useProgress'

/** One stop on the way through a topic. A step is the slug of an exercise, or videos of a series: `namaste-javascript/7`, `namaste-javascript/1-6`. */
export type Station = { title: string; steps: string[] }
/** You can skip what you know. That is not the same as done. */
export type Step = Row & { skipped: boolean }

/** `src/tracks/<track>/path.ts` */
export const paths = Object.fromEntries(Object.entries(import.meta.glob<Station[]>('/src/tracks/*/path.ts', { eager: true, import: 'default' })).map(([file, stations]) => [file.split('/').at(-2)!, stations]))

/** Nothing, if the exercise belongs to another role. */
export function stepsOf(name: string, rows: Row[]): Row[] {
  const [slug, range] = name.split('/')
  const row = rows.find((row) => row.slug === slug)
  if (!row || !range) return row ? [row] : []
  const [from, to] = range.split('-').map(Number) as [number, number?]
  return Array.from({ length: (to ?? from) - from + 1 }, (_, i) => kinds[row.kind]!.step!(row, from + i))
}

/** What you would do now. A solution that you have seen is not a task any more. It comes back for revision. */
const isOpen = (step: Step) => !step.done && !step.open && !step.skipped

/** What you have started comes first, even if it is further on. */
const nextIn = (steps: Step[]) => steps.find((step) => step.started && isOpen(step)) ?? steps.find(isOpen)

/** The way through a topic, with your progress. */
export function pathOf(track: string, rows: Row[], skipped: string[]) {
  const stations = (paths[track] ?? []).flatMap(({ title, steps: names }) => {
    const steps = names.flatMap((name) => stepsOf(name, rows)).map((step): Step => ({ ...step, skipped: !step.done && skipped.includes(step.slug) }))
    return steps.length ? { title, steps, minutes: steps.reduce((sum, step) => sum + (step.minutes ?? 0), 0), behind: !steps.some(isOpen) } : []
  })
  const steps = stations.flatMap((station) => station.steps)
  const next = nextIn(steps)
  return {
    stations, steps, next,
    /** The next thing to do yourself, for a day that begins with practice. */
    task: nextIn(steps.filter((step) => !kinds[step.kind]!.teaches)),
    /** The station where you are. */
    at: stations.findIndex((station) => station.steps.includes(next!)),
  }
}
export type Path = ReturnType<typeof pathOf>

/** `129` is "2 h 9 min". */
export const timeOf = (minutes: number) => [minutes >= 60 && `${Math.floor(minutes / 60)} h`, minutes % 60 > 0 && `${minutes % 60} min`].filter(Boolean).join(' ')
