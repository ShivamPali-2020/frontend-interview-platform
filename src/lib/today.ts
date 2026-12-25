import { startOfDay } from './db'
import { pathOf } from './path'
import { isFor, stackOf, type Role } from './roles'
import type { Row } from './useProgress'

const DAY = 86_400_000

/** The board of today, for the topics of your roles: something to solve, the next step on your path, what is due, and a change of scene. */
export function today(rows: Row[], skipped: string[], roles: Role[], now = Date.now()) {
  const topics = stackOf(roles)
  const mine = rows.filter((row) => isFor(row, roles))
  const ways = topics.map((track) => ({ track, ...pathOf(track, mine, skipped) })).filter((way) => way.steps.length)
  const open = ways.filter((way) => way.next)
  // You stay in the topic that you have begun.
  const main = open.find((way) => way.steps.some((step) => step.done || step.started)) ?? open[0]
  // The other topics take turns from day to day.
  const others = open.filter((way) => way !== main)
  return {
    ways,
    main,
    other: others[Math.round(startOfDay(now) / DAY) % (others.length || 1)],
    // More than two would not leave time for anything new.
    due: mine.filter((row) => row.due && topics.includes(row.track)).slice(0, 2),
  }
}
export type Way = ReturnType<typeof today>['ways'][number]
