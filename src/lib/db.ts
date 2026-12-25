import Dexie, { type EntityTable } from 'dexie'
import type { Drawn } from '@/features/interview/board'
import type { Message } from '@/features/ai/config'
import type { Report } from '@/features/interview/interview'
import type { Setup } from '@/features/interview/rounds'
import type { Colour } from './registry'

export type Draft = { missionId: string; code: string }
/** `review` is what the AI wrote about it. */
export type Attempt = { id: number; missionId: string; code: string; stage: 1 | 2; passed: number; total: number; at: number; review?: string }
export type Revision = { missionId: string; intervalDays: number; dueAt: number }
export type Episode = {
  id: number
  title: string
  url: string
  done: boolean
  revise: boolean
  confidence: 0 | 1 | 2 | 3
  notes: string
}
export type LessonProgress = { slug: string; learned?: boolean; prediction?: number; fixOpen?: boolean; doneAt?: number }
/** One interview question from the React story. `known` is your own verdict, `feedback` is what the AI wrote about your answer. */
export type Answer = { question: string; text?: string; known?: boolean; feedback?: string }
/** A page of the official documentation that you marked as read. */
export type ReadDoc = { path: string; readAt: number }
export type Interview = Setup & {
  id: number
  startedAt: number
  endedAt?: number
  /** Milliseconds on the call. The clock stops while the page is closed. */
  used: number
  system: string
  messages: Message[]
  /** The shared editor. In a machine coding round, the files as JSON. */
  code: string
  /** Lines that you wrote and took back. */
  deleted?: string[]
  /** The whiteboard, and a picture of it if something was drawn by hand. */
  board?: Drawn[]
  sketch?: string
  report?: Report
  /** The model that wrote the report. */
  reporter?: string
  /** Dollars. */
  cost: number
}
/** A sticky note of your own on the map. */
export type Sticky = { id: string; text: string; x: number; y: number; colour: Colour }
/** What the app remembers about you, apart from progress. */
export type Settings = { support: { solved: number; distance: number; at: number; ended?: boolean } }
export type Rating = 'shaky' | 'okay' | 'solid'

const db = new Dexie('casework') as Dexie & {
  drafts: EntityTable<Draft, 'missionId'>
  attempts: EntityTable<Attempt, 'id'>
  revisions: EntityTable<Revision, 'missionId'>
  episodes: EntityTable<Episode, 'id'>
  lessons: EntityTable<LessonProgress, 'slug'>
  answers: EntityTable<Answer, 'question'>
  docs: EntityTable<ReadDoc, 'path'>
  interviews: EntityTable<Interview, 'id'>
  notes: EntityTable<Sticky, 'id'>
  settings: EntityTable<{ key: string; value: unknown }, 'key'>
}

db.version(1).stores({
  drafts: 'missionId',
  attempts: '++id, missionId',
  revisions: 'missionId',
  episodes: '++id, &url',
})
db.version(2).stores({ lessons: 'slug', answers: 'question' })
db.version(3).stores({ docs: 'path' })
db.version(4).stores({ interviews: '++id' })
db.version(5).stores({ notes: 'id', settings: 'key' })

// Pure rules

export const isFullPass = (a: Attempt) => a.stage === 2 && a.total > 0 && a.passed === a.total
export const isStagePass = (a: Attempt) => a.total > 0 && a.passed === a.total

export function nextInterval(rating: Rating, previousDays = 0) {
  if (rating === 'shaky') return 1
  if (rating === 'okay') return 3
  return Math.max(7, previousDays * 2)
}

export function startOfDay(time: number, addDays = 0) {
  const date = new Date(time)
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() + addDays)
  return date.getTime()
}

/** Consecutive days with an attempt, ending today or yesterday. */
export function streak(times: number[], now = Date.now()) {
  const days = new Set(times.map((time) => startOfDay(time)))
  let offset = days.has(startOfDay(now)) ? 0 : -1
  let count = 0
  while (days.has(startOfDay(now, offset))) {
    count++
    offset--
  }
  return count
}

export function progressOf(attempts: Attempt[], revision?: Revision, now = Date.now()) {
  const due = !!revision && revision.dueAt <= now
  const solved = attempts.some(isFullPass)
  // A due revision locks the explanation again until it is re-solved or revealed.
  const unlocked = due ? attempts.some((a) => isFullPass(a) && a.at >= revision.dueAt) : solved || !!revision
  return { due, solved, unlocked, twistOpen: !!revision || attempts.some(isStagePass), started: attempts.length > 0 }
}

// Reads

export const getDraft = (missionId: string) => db.drafts.get(missionId)
export const getAttempts = (missionId?: string) =>
  missionId ? db.attempts.where({ missionId }).toArray() : db.attempts.toArray()
export const getRevisions = () => db.revisions.toArray()
export const getEpisodes = () => db.episodes.toArray()
export const getLessons = () => db.lessons.toArray()
export const getAnswers = () => db.answers.toArray()
export const getReadDocs = () => db.docs.toArray()
export const getInterviews = () => db.interviews.toArray()
export const getInterview = (id: number) => db.interviews.get(id)
export const getNotes = () => db.notes.toArray()
export const getSetting = async <K extends keyof Settings>(key: K) => (await db.settings.get(key))?.value as Settings[K] | undefined

// Writes

export const saveDraft = (missionId: string, code: string) => db.drafts.put({ missionId, code })
export const addAttempt = (attempt: Omit<Attempt, 'id' | 'at'>) => db.attempts.add({ ...attempt, at: Date.now() })

export const saveReview = (id: number, review: string) => db.attempts.update(id, { review })

export const rate = (missionId: string, rating: Rating) =>
  db.transaction('rw', db.revisions, async () => {
    const intervalDays = nextInterval(rating, (await db.revisions.get(missionId))?.intervalDays)
    await db.revisions.put({ missionId, intervalDays, dueAt: startOfDay(Date.now(), intervalDays) })
  })
export const reveal = (missionId: string) => rate(missionId, 'shaky')

/** Adds one episode per `title | url` line. Returns the lines it could not use. */
export async function addEpisodes(text: string) {
  const known = new Set((await db.episodes.toArray()).map((e) => e.url))
  const rejected: string[] = []
  for (const line of text.split('\n').map((l) => l.trim()).filter(Boolean)) {
    const split = line.lastIndexOf('|')
    const title = line.slice(0, split).trim()
    const url = line.slice(split + 1).trim()
    if (split < 1 || !title || !/^https?:\/\/\S+$/.test(url) || known.has(url)) {
      rejected.push(line)
      continue
    }
    known.add(url)
    await db.episodes.add({ title, url, done: false, revise: false, confidence: 0, notes: '' })
  }
  return rejected
}
/** Course videos get a row the first time you interact with them. */
export const saveEpisode = (video: Pick<Episode, 'title' | 'url'>, changes: Partial<Omit<Episode, 'id'>>) =>
  db.transaction('rw', db.episodes, async () => {
    const saved = await db.episodes.get({ url: video.url })
    if (saved) await db.episodes.update(saved.id, changes)
    else await db.episodes.add({ done: false, revise: false, confidence: 0, notes: '', ...changes, title: video.title, url: video.url })
  })
export const deleteEpisode = (id: number) => db.episodes.delete(id)

export const saveLesson = (slug: string, changes: Omit<LessonProgress, 'slug'>) => db.lessons.upsert(slug, changes)
export const saveAnswer = (question: string, changes: Omit<Answer, 'question'>) => db.answers.upsert(question, changes)
export const markDoc = (path: string, read: boolean) => (read ? db.docs.put({ path, readAt: Date.now() }) : db.docs.delete(path))

export const addInterview = (interview: Omit<Interview, 'id'>) => db.interviews.add(interview)
type Changes = Partial<Omit<Interview, 'id'>>
/** With a function, nothing can change between reading and writing. You may be typing while the interviewer answers. */
export const saveInterview = (id: number, changes: Changes | ((now: Interview) => Changes)) =>
  db.interviews.update(id, typeof changes === 'function' ? (now) => void Object.assign(now, changes(now)) : changes)
export const deleteInterview = (id: number) => db.interviews.delete(id)

export const saveNote = (note: Sticky) => db.notes.put(note)
export const deleteNote = (id: string) => db.notes.delete(id)
export const saveSetting = <K extends keyof Settings>(key: K, value: Settings[K]) => db.settings.put({ key, value })

// Backup

/** The name of the app was Casework once. Old and new backups both carry it, so that both can be read. */
export async function exportData() {
  const tables = await Promise.all(db.tables.map(async (t) => [t.name, await t.toArray()] as const))
  return JSON.stringify({ app: 'casework', version: db.verno, tables: Object.fromEntries(tables) }, null, 2)
}

/** Replaces every table in the backup. A bad file throws and leaves the current data untouched. */
export async function importData(json: string) {
  const backup = JSON.parse(json)
  const valid =
    backup?.app === 'casework' &&
    backup.version <= db.verno &&
    // An older backup does not know the newer tables. Those stay as they are.
    db.tables.every((t) => Array.isArray(backup.tables?.[t.name]) || (backup.version < db.verno && !(t.name in (backup.tables ?? {}))))
  if (!valid) throw new Error('This is not a backup that this version of Engineering Gym can read.')
  await db.transaction('rw', db.tables, async () => {
    for (const table of db.tables.filter((t) => t.name in backup.tables)) {
      await table.clear()
      await table.bulkAdd(backup.tables[table.name])
    }
  })
}
