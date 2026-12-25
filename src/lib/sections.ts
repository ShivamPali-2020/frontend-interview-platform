import { outputOf, questionsOf } from './output'
import { paths, stepsOf } from './path'
import { kinds, tracks, type Resource } from './registry'
import { TABS, type Place, type Tab } from './tabs'
import type { Row } from './useProgress'

const LEVELS = ['Refresher', 'Intermediate', 'Advanced'] as const
type Group = { title?: string; about?: string; rows: Row[] }
type Section = { kind: string; title: string; about: string; groups: Group[] }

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
export const sectionsOf = (track: string, rows: Row[]): Section[] =>
  Object.entries(kinds).flatMap(([kind, { title, about }]) => {
    const own = rows.filter((row) => row.track === track && row.kind === kind)
    return own.length ? { kind, title, about, groups: groupsOf(track, own) } : []
  })

/** An exercise as it appears in one tab. If only some of its steps belong there, the note counts and opens only those. */
function partOf(row: Row, { steps, solved }: Place): Row {
  if (solved) return { ...row, path: `${row.path}?step=solution`, label: 'Shows the solution', started: false, open: true, done: false, due: false, minutes: undefined }
  if (!steps) return row
  const left = steps.filter((step) => !row.finished?.includes(step))
  const count = steps.length - left.length
  const done = !left.length
  return {
    ...row,
    path: `${row.path}?step=${(left[0] ?? steps[0]!).toLowerCase()}`,
    label: done ? 'Finished' : count ? `${count} of ${steps.length} steps` : 'New',
    started: count > 0, open: done, done, due: false,
    // The time on a card is for the whole exercise.
    minutes: undefined,
  }
}

/** The tabs of a track that have something in them. */
export const tabsOf = (track: string, rows: Row[]) =>
  (Object.keys(TABS) as Tab[]).flatMap((tab) => {
    const placeOf = (row: Row) => kinds[row.kind]!.places(row).find((place) => place.tab === tab && place.steps?.length !== 0)
    const own = rows.filter((row) => row.track === track)
    const here = own.flatMap((row) => { const place = placeOf(row); return place ? [partOf(row, place)] : [] })
    const sections = sectionsOf(track, here).map((section) => {
      const { title = section.title, about = section.about, solved } = placeOf(section.groups[0]!.rows[0]!)!
      return { ...section, title, about, groups: solved ? section.groups.map((group) => ({ ...group, about: '' })) : section.groups }
    })
    const resources: Resource[] = tracks[track]!.resources?.filter((resource) => resource.tab === tab) ?? []
    const more = tab === 'path' ? paths[track]?.some(({ steps }) => steps.some((step) => stepsOf(step, rows).length)) : tab === 'output' ? outputOf(track) : tab === 'rapid' && (questionsOf(track) || own.some((row) => row.questionCount))
    return sections.length || resources.length || more ? [{ tab, rows: here, sections, resources }] : []
  })
