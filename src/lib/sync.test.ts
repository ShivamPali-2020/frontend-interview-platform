import Dexie from 'dexie'
import { IDBFactory, IDBKeyRange } from 'fake-indexeddb'
import { afterAll, beforeAll, expect, test, vi } from 'vitest'
import type { Change } from './api'
import type { Interview } from './db'

// The real code of the browser talks to the real server. Every device has a database of its own.

type Person = { id: string; cookie: string }
type Site = { site: string; person: (name: string) => Promise<Person>; rows: (user: string) => Promise<Pick<Change, 'kind' | 'key' | 'value'>[]>; close: () => Promise<void> }
let gym: Site
beforeAll(async () => {
  // As a plain text, because the types of Cloudflare and of a browser do not mix.
  const { openSite } = await import('../../server/testing.ts' as string)
  gym = await openSite()
})
afterAll(async () => {
  vi.unstubAllGlobals()
  await gym.close()
})

const real = fetch
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

/** A browser. `prepare` can put something into its database before our code opens it. */
async function browser(person?: Person, prepare?: () => Promise<void>) {
  Object.assign(Dexie.dependencies, { indexedDB: new IDBFactory(), IDBKeyRange })
  await prepare?.()
  vi.resetModules()
  const [db, { sync, settle, useSync }, { refresh }, { now }] = [await import('./db'), await import('./sync'), await import('./account'), await import('./changes')]
  const store = new Map<string, string>()
  let line: Promise<unknown> = Promise.resolve()
  const self = {
    ...db, settle, useSync, now, store, cookie: person?.cookie ?? '', online: true, asked: [] as string[],
    /** Everything that a page does with the server, as this browser. */
    async sync() {
      vi.stubGlobal('localStorage', { getItem: (key: string) => store.get(key) ?? null, setItem: (key: string, value: string) => store.set(key, value), removeItem: (key: string) => store.delete(key) })
      vi.stubGlobal('navigator', { locks: { request: (_: string, work: () => Promise<unknown>) => (line = line.then(work)) } })
      vi.stubGlobal('fetch', (path: string, init: RequestInit) => {
        if (path.startsWith('http')) return real(path, init)
        if (!self.online) return Promise.reject(new TypeError('Failed to fetch'))
        self.asked.push(`${init.method} ${path} ${init.body ?? ''}`)
        return real(gym.site + path, { ...init, headers: { ...init.headers, cookie: self.cookie, origin: gym.site } })
      })
      await refresh()
      await sync()
    },
  }
  return self
}

const KEYS = JSON.stringify({ openrouter: 'SECRET-KEY' })
const attempt = (missionId: string, over = {}) => ({ missionId, code: `// ${missionId}`, stage: 2 as const, passed: 3, total: 3, ...over })
const stored = (person: Person) => gym.rows(person.id)
const interview = (over = {}): Omit<Interview, 'id'> => ({ topic: 'React', level: 'Senior', minutes: 30, byVoice: true, accent: 'en-IN', resume: 'MY-RESUME', job: 'THE-JOB', startedAt: 1_000_000, used: 60_000, system: 'You interview. MY-RESUME', messages: [{ role: 'user', content: 'MY-ANSWER' }], code: 'MY-CODE', cost: 0.1, ...over })

test('two devices of one person end up with the same progress', async () => {
  const ann = await gym.person('ann')
  const [laptop, phone] = [await browser(ann), await browser(ann)]
  await laptop.addAttempt(attempt('debounce'))
  await laptop.saveLesson('props', { learned: true })
  await laptop.saveEpisode({ title: 'Closures', url: 'https://a.test/1' }, { notes: 'scope' })
  await wait(20)
  // The phone was used before the login, and offline.
  await phone.addAttempt(attempt('retry'))
  await phone.saveEpisode({ title: 'Closures', url: 'https://a.test/1' }, { done: true })
  await phone.reveal('memo')

  await laptop.sync()
  await phone.sync()
  await laptop.sync()
  for (const device of [laptop, phone]) {
    expect((await device.getAttempts()).map((a) => a.missionId).sort()).toEqual(['debounce', 'retry'])
    expect(await device.getLessons()).toEqual([{ slug: 'props', learned: true }])
    expect(await device.getRevisions()).toMatchObject([{ missionId: 'memo' }])
    // It was the same video on both, and the last change wins.
    expect(await device.getEpisodes()).toMatchObject([{ url: 'https://a.test/1', done: true, notes: '' }])
    expect(await device.countUnsent()).toBe(0)
  }
  expect(await laptop.exportData()).toBe(await phone.exportData())

  // With nothing new, one question is enough.
  phone.asked = []
  await phone.sync()
  expect(phone.asked.filter((line) => line.includes('/api/sync'))).toHaveLength(1)
})

test('the last change wins, also when it deletes something', async () => {
  const bob = await gym.person('bob')
  const [one, two] = [await browser(bob), await browser(bob)]
  await one.saveNote({ id: 'a', text: 'first', x: 0, y: 0, colour: 'green' })
  await one.saveNote({ id: 'b', text: 'to delete', x: 0, y: 0, colour: 'green' })
  await one.sync()
  await two.sync()
  expect((await two.getNotes()).map((n) => n.text)).toEqual(['first', 'to delete'])

  await one.saveNote({ id: 'a', text: 'older', x: 0, y: 0, colour: 'green' })
  await wait(20)
  await two.saveNote({ id: 'a', text: 'newer', x: 0, y: 0, colour: 'green' })
  await two.deleteNote('b')
  await two.sync()
  await one.sync()
  await two.sync()
  for (const device of [one, two]) expect((await device.getNotes()).map((n) => n.text)).toEqual(['newer'])
})

test('a change on a device with a late clock still counts, if it came later', async () => {
  const kim = await gym.person('kim')
  const [good, late] = [await browser(kim), await browser(kim)]
  await good.saveAnswer('What is a key?', { text: 'first' })
  await good.sync()
  await late.sync()
  vi.useFakeTimers({ toFake: ['Date'], now: Date.now() - 3_600_000 })
  await late.saveAnswer('What is a key?', { text: 'second' })
  vi.useRealTimers()
  await late.sync()
  await good.sync()
  expect(await good.getAnswers()).toMatchObject([{ text: 'second' }])
})

test('your résumé, the job and the conversation never leave the browser, but the report does', async () => {
  const lee = await gym.person('lee')
  const [laptop, phone] = [await browser(lee), await browser(lee)]
  await laptop.saveDraft('interview-resume', 'MY-RESUME')
  await laptop.saveDraft('interview-job', 'THE-JOB')
  await laptop.saveDraft('debounce', 'my draft')
  const id = await laptop.addInterview(interview())
  await laptop.saveInterview(id, { board: [], deleted: ['MY-MISTAKE'], sketch: 'MY-SKETCH' })
  await laptop.sync()
  expect((await stored(lee)).map((row) => row.kind)).toEqual(['drafts', 'summary'])

  await laptop.saveInterview(id, { endedAt: 2_000_000, report: { verdict: 'Pass' } as Interview['report'], reporter: 'some-model' })
  await laptop.sync()
  const all = JSON.stringify(await stored(lee)) + laptop.asked.join()
  for (const secret of ['MY-RESUME', 'THE-JOB', 'MY-ANSWER', 'MY-CODE', 'MY-MISTAKE', 'MY-SKETCH']) expect(all).not.toContain(secret)

  await phone.sync()
  expect(await phone.getInterview(id)).toMatchObject({ topic: 'React', report: { verdict: 'Pass' }, messages: [], code: '', system: '' })
  expect(await phone.getDraft('interview-resume')).toBeUndefined()
  // What comes back does not harm the original.
  await phone.saveInterview(id, { reporter: 'another-model' })
  await phone.sync()
  await laptop.sync()
  expect(await laptop.getInterview(id)).toMatchObject({ reporter: 'another-model', messages: [{ content: 'MY-ANSWER' }], code: 'MY-CODE', resume: 'MY-RESUME' })
})

test('what you change while it is on the way goes out the next time', async () => {
  const max = await gym.person('max')
  const [one, two] = [await browser(max), await browser(max)]
  await one.saveDraft('debounce', 'v1')
  const running = one.sync()
  // As soon as the first piece has left.
  await vi.waitUntil(() => one.asked.some((line) => line.includes('v1')))
  await one.saveDraft('debounce', 'v2')
  await running
  await one.sync()
  await two.sync()
  expect(await two.getDraft('debounce')).toEqual({ missionId: 'debounce', code: 'v2' })
})

test('without a connection nothing is lost, and a lot of progress goes in pieces', async () => {
  const zoe = await gym.person('zoe')
  const [one, two] = [await browser(zoe), await browser(zoe)]
  for (let i = 0; i < 450; i++) await one.markDoc(`learn/${i}`, true)
  await one.saveDraft('long', 'x'.repeat(150_000))
  await one.saveDraft('longer', 'y'.repeat(150_000))
  // This one is too long for the server. It stays here, and does not stop the others.
  await one.saveDraft('too long', 'z'.repeat(250_000))
  one.online = false
  await one.sync()
  expect(await one.countUnsent()).toBe(453)
  one.online = true
  await one.sync()
  expect(await one.countUnsent()).toBe(0)
  await two.sync()
  expect(await two.getReadDocs()).toHaveLength(450)
  expect((await two.getDraft('longer'))?.code).toHaveLength(150_000)
  expect(await two.getDraft('too long')).toBeUndefined()
})

test('a backup replaces the progress on every device', async () => {
  const ivy = await gym.person('ivy')
  const [one, two] = [await browser(ivy), await browser(ivy)]
  await one.addAttempt(attempt('debounce'))
  const backup = await one.exportData()
  expect(Object.keys(JSON.parse(backup).tables)).not.toContain('changes')
  await one.sync()
  await two.addAttempt(attempt('retry'))
  await two.sync()
  await two.importData(backup)
  await two.sync()
  await one.sync()
  for (const device of [one, two]) expect((await device.getAttempts()).map((a) => a.missionId)).toEqual(['debounce'])
})

test('the progress of another account waits for your decision', async () => {
  const [ada, eve] = [await gym.person('ada'), await gym.person('eve')]
  const shared = await browser(ada)
  await shared.addAttempt(attempt('debounce'))
  await shared.sync()
  shared.cookie = eve.cookie
  shared.store.set('ai-keys', KEYS)
  await shared.addAttempt(attempt('retry'))
  await shared.sync()
  expect(await stored(eve)).toEqual([])
  expect(await shared.getAttempts()).toHaveLength(2)

  // Then the next person must not use the AI of the last one, either.
  await shared.settle('replace')
  expect([await shared.getAttempts(), shared.store.has('ai-keys')]).toEqual([[], false])
  expect((await stored(ada)).filter((row) => row.kind === 'attempts')).toHaveLength(1)

  // The other way: it all belongs to somebody who made a new account.
  const [old, fresh] = [await gym.person('old'), await gym.person('fresh')]
  const own = await browser(old)
  await own.addAttempt(attempt('debounce'))
  await own.sync()
  own.cookie = fresh.cookie
  own.store.set('ai-keys', KEYS)
  await own.sync()
  await own.settle('keep')
  expect(own.store.get('ai-keys')).toBe(KEYS)
  expect((await stored(fresh)).filter((row) => row.kind === 'attempts')).toHaveLength(1)
  expect(await own.countUnsent()).toBe(0)
})

test('the key of an AI leaves this browser neither to the server nor in an export', async () => {
  const zara = await gym.person('zara')
  const device = await browser(zara)
  device.store.set('ai-keys', KEYS)
  await device.addAttempt(attempt('debounce'))
  await device.saveDraft('interview-resume', 'MY-RESUME')
  await device.sync()
  expect(device.asked).toContainEqual(expect.stringContaining('POST /api/sync'))
  expect([...device.asked, await device.exportData(), JSON.stringify(await stored(zara))].join()).not.toContain('SECRET-KEY')
})

test('partners get a summary, and it follows what you do', async () => {
  const sam = await gym.person('sam')
  const device = await browser(sam)
  const summary = async () => JSON.parse((await stored(sam)).find((row) => row.kind === 'summary')!.value!)
  await device.addAttempt(attempt('started', { passed: 1 }))
  await device.sync()
  expect(await summary()).toMatchObject({ open: [], solved: {}, days: 1 })
  await device.addAttempt(attempt('debounce'))
  await device.reveal('memo')
  await device.sync()
  expect(await summary()).toEqual({ open: ['debounce', 'memo'], solved: { debounce: expect.any(Number) }, days: 1, last: expect.any(Number) })
})

test('the old numbers become times, and nothing is lost on the way', async () => {
  const pat = await gym.person('pat')
  const before = {
    drafts: [{ missionId: 'debounce', code: 'draft' }, { missionId: 'interview-resume', code: 'MY-RESUME' }],
    // Two runs in the same millisecond should not happen, but they must not swallow each other.
    attempts: [1, 2, 3].map((id) => ({ id, ...attempt('debounce'), at: [5000, 6000, 6000][id - 1] })),
    revisions: [{ missionId: 'debounce', intervalDays: 7, dueAt: 9000 }],
    episodes: [{ id: 1, title: 'One', url: 'https://a.test/1', done: true, revise: false, confidence: 2, notes: 'n' }, { id: 2, title: 'Two', url: 'https://a.test/2', done: false, revise: true, confidence: 0, notes: '' }],
    lessons: [{ slug: 'props', learned: true, doneAt: 7000 }],
    interviews: [{ id: 1, ...interview({ report: { verdict: 'Pass' } }) }, { id: 2, ...interview({ startedAt: 2_000_000 }) }],
  }
  const device = await browser(pat, async () => {
    const old = new Dexie('casework')
    old.version(1).stores({ drafts: 'missionId', attempts: '++id, missionId', revisions: 'missionId', episodes: '++id, &url' })
    old.version(2).stores({ lessons: 'slug', answers: 'question' })
    old.version(3).stores({ docs: 'path' })
    old.version(4).stores({ interviews: '++id' })
    old.version(5).stores({ notes: 'id', settings: 'key' })
    for (const [name, rows] of Object.entries(before)) await old.table(name).bulkAdd(rows)
    old.close()
  })
  expect((await device.getAttempts()).map((a) => [a.id, a.at])).toEqual([[5000, 5000], [6000, 6000], [6001, 6000]])
  expect(await device.getEpisodes()).toEqual(before.episodes.map((e) => ({ ...e, id: e.url })))
  expect((await device.getInterviews()).map((i) => [i.id, i.messages.length])).toEqual([[1_000_000, 1], [2_000_000, 1]])
  expect(await device.getLessons()).toEqual(before.lessons)
  expect(await device.getDraft('interview-resume')).toEqual(before.drafts[1])

  await device.sync()
  const rows = await stored(pat)
  expect(rows.map((row) => `${row.kind}/${row.key}`)).toEqual(['attempts/5000', 'attempts/6000', 'attempts/6001', 'drafts/debounce', 'episodes/https://a.test/1', 'episodes/https://a.test/2', 'interviews/1000000', 'lessons/props', 'revisions/debounce', 'summary/'])
  expect(JSON.stringify(rows)).not.toContain('MY-')

  // An old backup has the old numbers, too.
  const backup = JSON.stringify({ app: 'casework', version: 5, tables: { ...before, answers: [], docs: [], notes: [], settings: [] } })
  await device.importData(backup)
  expect((await device.getAttempts()).map((a) => a.id)).toEqual([5000, 6000, 6001])
  expect(await device.countUnsent()).toBeGreaterThan(0)
})
