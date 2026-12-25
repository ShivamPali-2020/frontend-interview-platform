import { startOfDay } from '@/lib/db'
import type { Row } from '@/lib/useProgress'

const DAY = 86_400_000

/** The board of today: one main problem, what is due, and the next chapter. */
export function today(rows: Row[], now = Date.now()) {
  const problems = rows.filter((row) => row.difficulty && !row.open && !row.due)
  // The kinds take turns from day to day, but what you have started comes first.
  const next = [...new Set(problems.map((row) => row.kind))].map((kind) => problems.find((row) => row.kind === kind)!)
  const chapters = rows.filter((row) => row.part && !row.done)
  return {
    main: problems.find((row) => row.started) ?? next[Math.round(startOfDay(now) / DAY) % (next.length || 1)],
    // More than two would not leave time for anything new.
    due: rows.filter((row) => row.due).slice(0, 2),
    chapter: chapters.find((row) => row.started) ?? chapters[0],
  }
}
