import { progressOf, type Attempt, type Episode, type LessonProgress, type Revision } from './db'
import type { Card } from './registry'

/** What you have done, as far as the progress of an exercise depends on it. */
export type Saved = { attempts: Attempt[]; revisions: Revision[]; lessons: LessonProgress[]; episodes: Episode[] }
/** `open` means that the solution is no secret any more, because you solved or revealed it. */
export type Progress = {
  label: string
  started: boolean
  open: boolean
  done: boolean
  due?: boolean
  /** The parts that are done: the stops of a design, the videos of a series. */
  finished?: string[]
}

/** For every kind with checks. The other kinds have rules of their own. */
export function solving({ slug }: Card, { attempts, revisions }: Saved): Progress {
  const { due, solved, unlocked, started } = progressOf(attempts.filter((a) => a.missionId === slug), revisions.find((r) => r.missionId === slug))
  const label = due ? 'Due for revision' : solved ? 'Solved' : unlocked ? 'Revealed' : started ? 'In progress' : 'New'
  return { label, started, open: unlocked, done: solved, due }
}
