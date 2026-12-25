import { useLiveQuery } from 'dexie-react-hooks'
import { getAttempts, getEpisodes, getLessons, getRevisions, getSkipped } from './db'
import type { Progress, Saved } from './progress'
import { cards, kinds, type Card } from './registry'

export type Row = Card & Progress

// The last known state lets a page appear at once, so that a note can shrink back to its place.
let last: (Saved & { skipped: string[] }) | undefined

/** All exercises with your progress. Returns nothing until saved data has loaded for the first time. */
export function useProgress() {
  const saved = useLiveQuery(async () => {
    const [attempts, revisions, lessons, episodes, skipped] = await Promise.all([getAttempts(), getRevisions(), getLessons(), getEpisodes(), getSkipped()])
    return (last = { attempts, revisions, lessons, episodes, skipped })
  }, [], last)
  return saved && { ...saved, rows: cards.map((card): Row => ({ ...card, ...kinds[card.kind]!.progress(card, saved) })) }
}

/** What to do next: first what is due, then what you have started, then what is new. */
export const nextOf = (rows: Row[]) => rows.find((r) => r.due) ?? rows.find((r) => r.started && !r.open) ?? rows.find((r) => !r.open)
