import 'fake-indexeddb/auto'
import { expect, test } from 'vitest'
import {
  addAttempt, addEpisodes, addInterview, deleteInterview, exportData, getAnswers, getAttempts, getEpisodes, getInterview, getInterviews, getLessons,
  getReadDocs, getRevisions, getSetting, getSkipped, importData, markDoc, nextInterval, progressOf, rate, reveal, saveAnswer, saveDraft, saveEpisode, saveInterview,
  saveLesson, saveReview, saveSetting, skip, startOfDay, streak, type Attempt,
} from './db'

const attempt = (over: Partial<Attempt> = {}): Attempt => ({
  id: 1, missionId: 'm', code: '', stage: 2, passed: 3, total: 3, at: 100, ...over,
})

test('revision gaps', () => {
  expect(nextInterval('shaky', 14)).toBe(1)
  expect(nextInterval('okay')).toBe(3)
  expect(nextInterval('solid')).toBe(7)
  expect(nextInterval('solid', 7)).toBe(14)
})

test('streak counts back from today or yesterday', () => {
  const now = new Date(2026, 5, 10, 9).getTime()
  const day = (n: number) => startOfDay(now, n) + 1000
  expect(streak([], now)).toBe(0)
  expect(streak([day(0), day(0), day(-1), day(-3)], now)).toBe(2)
  expect(streak([day(-1), day(-2)], now)).toBe(2)
  expect(streak([day(-2)], now)).toBe(0)
})

test('explanation locks until solved, and again when due', () => {
  expect(progressOf([], undefined).unlocked).toBe(false)
  expect(progressOf([attempt({ stage: 1 })])).toMatchObject({ unlocked: false, twistOpen: true })
  expect(progressOf([attempt()]).unlocked).toBe(true)
  const revision = { missionId: 'm', intervalDays: 1, dueAt: 500 }
  expect(progressOf([], revision, 400).unlocked).toBe(true)
  expect(progressOf([attempt()], revision, 600)).toMatchObject({ due: true, unlocked: false })
  expect(progressOf([attempt({ at: 550 })], revision, 600).unlocked).toBe(true)
})

test('episodes, then export and import', async () => {
  expect(await addEpisodes('One | https://a.test/1\nno url\nAgain | https://a.test/1')).toHaveLength(2)
  await saveDraft('m', 'code')
  await addAttempt({ missionId: 'm', code: 'x', stage: 1, passed: 1, total: 2 })
  await reveal('m')
  const backup = await exportData()

  await rate('m', 'solid')
  await addEpisodes('Two | https://a.test/2')
  await expect(importData('{"app":"other"}')).rejects.toThrow()
  expect(await getEpisodes()).toHaveLength(2)

  await importData(backup)
  expect(await exportData()).toBe(backup)
  expect(await getEpisodes()).toHaveLength(1)
  expect(await getAttempts('m')).toHaveLength(1)
  expect((await getRevisions())[0]?.intervalDays).toBe(1)
})

test('a link without a title gets its address as the title', async () => {
  expect(await addEpisodes('https://www.a.test/three?x=1')).toEqual([])
  expect((await getEpisodes()).at(-1)).toMatchObject({ title: 'a.test/three?x=1', url: 'https://www.a.test/three?x=1', done: false })
})

test('a backup has your plates and the steps that you skipped, but skipping is no progress', async () => {
  await saveSetting('roles', ['frontend', 'testing'])
  await skip('closures', true)
  await skip('pN6jk0uUrD8', true)
  await skip('closures', false)
  const backup = await exportData()
  await skip('pN6jk0uUrD8', false)
  await saveSetting('roles', ['frontend'])
  expect(await getSkipped()).toEqual([])
  const before = [await getLessons(), await getEpisodes()]
  await importData(backup)
  expect([await getSkipped(), await getSetting('roles')]).toEqual([['pN6jk0uUrD8'], ['frontend', 'testing']])
  expect([await getLessons(), await getEpisodes()]).toEqual(before)
})

test('saving a course video updates one row and keeps earlier notes', async () => {
  const video = { title: 'Closures', url: 'https://a.test/closures' }
  await saveEpisode(video, { notes: 'scope travels with the function' })
  await saveEpisode(video, { done: true })
  const rows = (await getEpisodes()).filter((e) => e.url === video.url)
  expect(rows).toHaveLength(1)
  expect(rows[0]).toMatchObject({ done: true, notes: 'scope travels with the function' })
})

test('chapters, answers and read pages keep earlier changes, also after an older backup', async () => {
  await saveLesson('props', { learned: true })
  await saveLesson('props', { prediction: 1 })
  await saveAnswer('What is a key for?', { text: 'identity' })
  await saveAnswer('What is a key for?', { known: true })
  await markDoc('learn', true)
  await markDoc('learn/typescript', true)
  await markDoc('learn/typescript', false)

  // Version 1 had no tables for chapters.
  const { tables } = JSON.parse(await exportData())
  const { drafts, attempts, revisions, episodes } = tables
  await importData(JSON.stringify({ app: 'casework', version: 1, tables: { drafts, attempts, revisions, episodes } }))
  expect(await getLessons()).toEqual([{ slug: 'props', learned: true, prediction: 1 }])
  expect(await getAnswers()).toEqual([{ question: 'What is a key for?', text: 'identity', known: true }])
  expect((await getReadDocs()).map((doc) => doc.path)).toEqual(['learn'])
})

test('interviews and what Claude wrote are saved, and an older backup leaves them alone', async () => {
  const setup = { topic: 'React', level: 'Senior', minutes: 30, byVoice: true, accent: 'en-IN' } as const
  const id = await addInterview({ ...setup, startedAt: 1, used: 0, system: 'You interview.', messages: [{ role: 'user', content: 'Hi' }], code: '', cost: 0 })
  await saveInterview(id, { code: 'const a = 1' })
  await saveInterview(id, { used: 60_000 })
  expect(await getInterview(id)).toMatchObject({ topic: 'React', code: 'const a = 1', used: 60_000, messages: [{ role: 'user', content: 'Hi' }] })
  const [first] = await getAttempts('m')
  await saveReview(first!.id, 'Clear names.')
  await saveAnswer('What is a ref?', { text: 'a box' })
  await saveAnswer('What is a ref?', { feedback: 'Say when it does not render.' })
  const backup = await exportData()

  // Version 3 had no interviews.
  const { interviews, ...older } = JSON.parse(backup).tables
  expect(interviews).toHaveLength(1)
  await importData(JSON.stringify({ app: 'casework', version: 3, tables: older }))
  expect(await getInterviews()).toHaveLength(1)
  await deleteInterview(id)
  expect(await getInterviews()).toHaveLength(0)

  await importData(backup)
  expect(await exportData()).toBe(backup)
  expect((await getAttempts('m'))[0]!.review).toBe('Clear names.')
  expect((await getAnswers()).find((a) => a.question === 'What is a ref?')).toMatchObject({ text: 'a box', feedback: 'Say when it does not render.' })
})
