import Dexie, { type EntityTable, type Transaction } from 'dexie'
import type { Drawn } from '@/features/interview/board'
import type { Message } from '@/features/ai/config'
import type { Report } from '@/features/interview/report'
import type { Setup } from '@/features/interview/rounds'
import type { Change } from './api'
import { isPrivate, notBefore, now, track, type Unsent } from './changes'
import type { Colour } from './registry'
import type { Role } from './roles'

export type Draft = { missionId: string; code: string }
/** The id is the time, so that two devices never give the same one. `review` is what the AI wrote about it. */
export type Attempt = { id: number; missionId: string; code: string; stage: 1 | 2; passed: number; total: number; at: number; review?: string }
export type Revision = { missionId: string; intervalDays: number; dueAt: number }
export type Episode = {
  /** The same as the url. */
  id: string
  title: string
  url: string
  done: boolean
  revise: boolean
  confidence: 0 | 1 | 2 | 3
  notes: string
}
/** A chapter or a design. `goals` are those that you reached in a simulator, and `simulated` means all of them. */
export type LessonProgress = { slug: string; learned?: boolean; prediction?: number; fixOpen?: boolean; goals?: string[]; simulated?: boolean; drawn?: boolean; doneAt?: number }
/** One interview question from the React story. `known` is your own verdict, `feedback` is what the AI wrote about your answer. */
export type Answer = { question: string; text?: string; known?: boolean; feedback?: string }
/** A page of the official documentation that you marked as read. */
export type ReadDoc = { path: string; readAt: number }
export type Interview = Setup & {
  /** The same as `startedAt`. */
  id: number
  startedAt: number
  endedAt?: number
  /** Milliseconds on the call. The clock stops while the page is closed. */
  used: number
  system: string
  /** Empty on your other devices, because only the report goes there. */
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
export type Settings = {
  /** How many problems you had solved when a set was last celebrated, and until when nobody asks for support. */
  support: { solved: number; quiet?: number }
  roles: Role[]
  /** The day on which you said "Later" to an interviewer who called. */
  later: number
  /** The note at the entrance that you took down. */
  news: number
}
export type Rating = 'shaky' | 'okay' | 'solid'
/** How far this browser is with the server (`sync.ts`), and whose progress it has. `summary` is the last one it sent. */
export type SyncState = { user: string; cursor: number; version: number; latest: number; summary?: string }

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
  changes: EntityTable<Unsent, 'id'>
  sync: EntityTable<SyncState & { id: 'state' }, 'id'>
}
/** Each skipped step is a setting of its own, so that two devices can skip at the same time. */
const SKIP = 'skip/'
/** The same for everything that an interview has drawn by chance: how often it came up. */
const DREW = 'drew/'
/** What you wrote to the team, by the id that only you have. The value says whether you have read the answer. */
const LETTER = 'letter/'
/** Everything that you made. It goes into a backup, and to your other devices. */
const YOURS = ['drafts', 'attempts', 'revisions', 'episodes', 'lessons', 'answers', 'docs', 'interviews', 'notes', 'settings']
db.use(track(YOURS))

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
// Until then, these rows had numbers that every device gave out by itself.
db.version(6).stores({ changes: 'id', sync: 'id' }).upgrade(async (tx) => {
  for (const name of ['attempts', 'episodes', 'interviews']) {
    const rows = renumbered(name, await tx.table(name).toArray())
    await tx.table(name).clear()
    await tx.table(name).bulkAdd(rows)
  }
  await tx.table('changes').clear()
  await markAll(tx)
})

function renumbered(name: string, rows: Record<string, unknown>[]) {
  if (name === 'episodes') return rows.map((row) => ({ ...row, id: row.url }))
  const time = { attempts: 'at', interviews: 'startedAt' }[name]
  if (!time) return rows
  const used = new Set<number>()
  return rows.map((row) => {
    let id = row[time] as number
    while (used.has(id)) id++
    used.add(id)
    return { ...row, id }
  })
}

/** Everything here is news for the server, but whatever it already has is newer. */
async function markAll(tx: Transaction) {
  const known = new Set(await tx.table('changes').toCollection().primaryKeys())
  for (const name of YOURS) {
    const keys = (await tx.table(name).toCollection().primaryKeys()).filter((key) => !isPrivate(name, key) && !known.has(`${name}/${key}`))
    await tx.table('changes').bulkPut(keys.map((key) => ({ id: `${name}/${key}`, at: 1 })))
  }
}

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
/** What you skipped on a path: slugs of exercises, and ids of videos. */
export const getSkipped = async () => (await db.settings.where('key').startsWith(SKIP).primaryKeys()).map((key) => key.slice(SKIP.length))
/** How often each situation, product and twist came up in your interviews. */
export const getDrawn = async () => new Map((await db.settings.where('key').startsWith(DREW).toArray()).map(({ key, value }) => [key.slice(DREW.length), value as number]))
export const getLetters = async () => (await db.settings.where('key').startsWith(LETTER).toArray()).map(({ key, value }) => ({ id: key.slice(LETTER.length), read: value as boolean }))
export const getSetting = async <K extends keyof Settings>(key: K) => (await db.settings.get(key))?.value as Settings[K] | undefined

// Writes

export const saveDraft = (missionId: string, code: string) => db.drafts.put({ missionId, code })
export function addAttempt(attempt: Omit<Attempt, 'id' | 'at'>) {
  const at = now()
  return db.attempts.add({ ...attempt, id: at, at })
}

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
    const url = line.slice(split + 1).trim()
    // Without a title, the address has to do.
    const title = split < 0 ? url.replace(/^https?:\/\/(www\.)?/, '') : line.slice(0, split).trim()
    if (!title || !/^https?:\/\/\S+$/.test(url) || known.has(url)) {
      rejected.push(line)
      continue
    }
    known.add(url)
    await db.episodes.add({ id: url, title, url, done: false, revise: false, confidence: 0, notes: '' })
  }
  return rejected
}
/** Course videos get a row the first time you interact with them. */
export const saveEpisode = (video: Pick<Episode, 'title' | 'url'>, changes: Partial<Omit<Episode, 'id'>>) =>
  db.transaction('rw', db.episodes, async () => {
    if (await db.episodes.get(video.url)) await db.episodes.update(video.url, changes)
    else await db.episodes.add({ done: false, revise: false, confidence: 0, notes: '', ...changes, id: video.url, title: video.title, url: video.url })
  })
export const deleteEpisode = (id: string) => db.episodes.delete(id)

export const saveLesson = (slug: string, changes: Omit<LessonProgress, 'slug'>) => db.lessons.upsert(slug, changes)
export const saveAnswer = (question: string, changes: Omit<Answer, 'question'>) => db.answers.upsert(question, changes)
export const markDoc = (path: string, read: boolean) => (read ? db.docs.put({ path, readAt: Date.now() }) : db.docs.delete(path))

export const addInterview = (interview: Omit<Interview, 'id'>) => db.interviews.add({ ...interview, id: interview.startedAt })
type Changes = Partial<Omit<Interview, 'id'>>
/** With a function, nothing can change between reading and writing. You may be typing while the interviewer answers. */
export const saveInterview = (id: number, changes: Changes | ((now: Interview) => Changes)) =>
  db.interviews.update(id, typeof changes === 'function' ? (now) => void Object.assign(now, changes(now)) : changes)
export const deleteInterview = (id: number) => db.interviews.delete(id)

export const saveNote = (note: Sticky) => db.notes.put(note)
export const deleteNote = (id: string) => db.notes.delete(id)
export const saveSetting = <K extends keyof Settings>(key: K, value: Settings[K]) => db.settings.put({ key, value })
export const skip = (step: string, on: boolean) => (on ? db.settings.put({ key: SKIP + step, value: true }) : db.settings.delete(SKIP + step))
export const saveLetter = (id: string, read: boolean) => db.settings.put({ key: LETTER + id, value: read })
export const countDrawn = (texts: string[]) =>
  db.transaction('rw', db.settings, async () => {
    for (const text of texts) await db.settings.put({ key: DREW + text, value: (((await db.settings.get(DREW + text))?.value as number | undefined) ?? 0) + 1 })
  })

// Your other devices

/** From an interview, only this leaves the browser: how it was set up, and the report. */
const REPORT = ['id', 'topic', 'level', 'minutes', 'defends', 'byVoice', 'who', 'voice', 'accent', 'provider', 'watch', 'handsFree', 'startedAt', 'endedAt', 'used', 'report', 'reporter', 'cost'] as const
const NO_CALL = { system: '', messages: [], code: '' }

/** The row as the server gets it: `null` if it is gone, and `undefined` if it stays here. */
function shared(table: string, key: string, row?: object) {
  // The server takes no longer keys and texts.
  if (key.length > 500) return undefined
  if (!row) return null
  // Without a report, the interview is not over yet.
  if (table === 'interviews' && !(row as Interview).report) return undefined
  const value = JSON.stringify(table === 'interviews' ? Object.fromEntries(REPORT.map((name) => [name, (row as Interview)[name]])) : row)
  return value.length > 200_000 ? undefined : value
}

const placeOf = (id: string) => {
  const [table = ''] = id.split('/', 1)
  const key = id.slice(table.length + 1)
  return { table, key, primary: ['attempts', 'interviews'].includes(table) ? Number(key) : key }
}

/** What the server does not know yet, in a piece that it accepts. `sent` has all that is settled with it. */
export const outgoing = () =>
  db.transaction('r', db.tables, async () => {
    const changes: Change[] = []
    const sent: Unsent[] = []
    let size = 0
    for (const { id, at } of await db.changes.limit(200).toArray()) {
      const { table, key, primary } = placeOf(id)
      const value = shared(table, key, await db.table(table).get(primary))
      size += value?.length ?? 0
      if (size > 200_000 && changes.length) break
      if (value !== undefined) changes.push({ kind: table, key, value, at })
      sent.push({ id, at })
    }
    return { changes, sent }
  })

/** Takes over what other devices changed, unless this one changed the same row later. */
export const merge = (changes: Change[], sent: Unsent[], state: SyncState) =>
  db.transaction('rw', db.tables, async () => {
    for (const { kind, key, value, at } of changes.filter((change) => YOURS.includes(change.kind))) {
      const id = `${kind}/${key}`
      if (((await db.changes.get(id))?.at ?? 0) > at) continue
      const { primary } = placeOf(id)
      const table = db.table(kind)
      if (value === null) await table.delete(primary)
      else await table.put({ ...(kind === 'interviews' && { ...NO_CALL, ...(await table.get(primary)) }), ...JSON.parse(value) })
      await db.changes.delete(id)
    }
    // Only now, because until here they protect what you sent from older changes. Meanwhile you may have changed it again.
    for (const { id, at } of sent) if ((await db.changes.get(id))?.at === at) await db.changes.delete(id)
    const latest = Math.max(state.latest, ...changes.map((change) => change.at))
    notBefore(latest)
    await db.sync.put({ ...state, latest, id: 'state' })
  })

export async function getSync() {
  const state = await db.sync.get('state')
  if (state) notBefore(state.latest)
  return state
}
export const countUnsent = () => db.changes.count()
/** Which version of the app wrote the state. A newer one may know tables that the older one had to ignore. */
export const version = () => db.verno

/** Whatever is here belongs to somebody new, for example after you deleted your account and made another one. */
export const markForNewAccount = () => db.transaction('rw', db.tables, async (tx) => (await db.sync.clear(), markAll(tx)))
/** Forgets everything in this browser. What is in an account stays there. */
export const clearBrowser = () =>
  db.transaction('rw', db.tables, async () => {
    for (const name of [...YOURS, 'changes', 'sync']) await db.table(name).clear()
  })

// Backup

/** The name of the app was Casework once. Old and new backups both carry it, so that both can be read. */
export async function exportData() {
  const tables = await Promise.all(YOURS.map(async (name) => [name, await db.table(name).toArray()] as const))
  return JSON.stringify({ app: 'casework', version: db.verno, tables: Object.fromEntries(tables) }, null, 2)
}

/** Replaces every table in the backup. A bad file throws and leaves the current data untouched. */
export async function importData(json: string) {
  const backup = JSON.parse(json)
  const valid =
    backup?.app === 'casework' &&
    backup.version <= db.verno &&
    // An older backup does not know the newer tables. Those stay as they are.
    YOURS.every((name) => Array.isArray(backup.tables?.[name]) || (backup.version < db.verno && !(name in (backup.tables ?? {}))))
  if (!valid) throw new Error('This is not a backup that this version of Engineering Gym can read.')
  await db.transaction('rw', db.tables, async () => {
    for (const name of YOURS.filter((name) => name in backup.tables)) {
      await db.table(name).clear()
      await db.table(name).bulkAdd(renumbered(name, backup.tables[name]))
    }
  })
}
