import { isFullPass, progressOf, startOfDay, streak, type Attempt, type LessonProgress, type Revision } from './db'

/**
 * What partners see of you, and nothing else: which problems you solved and when, and your days in a row.
 * `open` are the ones that you solved or revealed. Only for these, the server gives you the code of a partner. It keeps this list to itself.
 */
export type Summary = { open: string[]; solved: Record<string, number>; days: number; last: number }

export function summaryOf({ attempts, revisions, lessons }: { attempts: Attempt[]; revisions: Revision[]; lessons: LessonProgress[] }): Summary {
  const tried = Object.groupBy(attempts, (a) => a.missionId)
  const slugs = [...new Set([...Object.keys(tried), ...revisions.map((r) => r.missionId)])].sort()
  const solved = slugs.flatMap((slug) => {
    const first = tried[slug]?.find(isFullPass)
    return first ? [[slug, first.at] as const] : []
  })
  const times = timesOf(attempts, lessons)
  const last = Math.max(0, ...times)
  return {
    // A problem that is due for revision stays open here, or the code of your partner would come and go.
    open: slugs.filter((slug) => progressOf(tried[slug] ?? [], revisions.find((r) => r.missionId === slug), 0).unlocked),
    solved: Object.fromEntries(solved),
    days: streak(times, last),
    last,
  }
}

/** Every moment that counts for the days in a row: runs of the checks, and finished chapters. */
export const timesOf = (attempts: Attempt[], lessons: LessonProgress[]) => [...attempts.map((a) => a.at), ...lessons.flatMap((l) => l.doneAt ?? [])]

/** Days in a row as they are today. A day without practice ends them. */
export const daysOf = ({ days, last }: Pick<Summary, 'days' | 'last'>, now = Date.now()) => (last >= startOfDay(now, -1) ? days : 0)
