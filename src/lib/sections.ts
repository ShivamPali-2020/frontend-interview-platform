import { kinds, tracks } from './registry'
import type { Row } from './useProgress'

const LEVELS = ['Refresher', 'Intermediate', 'Advanced'] as const
type Group = { title?: string; about?: string; rows: Row[] }

/** Chapters come in the parts of their course, exercises in levels, and everything else in one group. */
function groupsOf(track: string, rows: Row[]): Group[] {
  const groups: Group[] = rows[0]!.part
    ? tracks[track]!.parts!.map((part, i) => ({ title: part.title, about: part.stage, rows: rows.filter((row) => row.part === i + 1) }))
    : rows[0]!.difficulty
      ? LEVELS.map((level) => ({ title: level, rows: rows.filter((row) => row.difficulty === level) }))
      : [{ rows }]
  return groups.filter((group) => group.rows.length)
}

/** What counts towards your progress. Videos and playgrounds do not. */
export const counts = (row: Row) => !!(row.difficulty ?? row.part)

/** What a track has: one section for each kind, in groups. */
export const sectionsOf = (track: string, rows: Row[]) =>
  Object.entries(kinds).flatMap(([kind, { title, about }]) => {
    const own = rows.filter((row) => row.track === track && row.kind === kind)
    return own.length ? { kind, title, about, groups: groupsOf(track, own) } : []
  })
