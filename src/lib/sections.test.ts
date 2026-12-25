import { afterAll, beforeAll, expect, test } from 'vitest'
import type { Saved } from './progress'
import { cards, kinds, tracks, type Card } from './registry'
import { tabsOf } from './sections'
import { TABS } from './tabs'
import { nextOf, type Row } from './useProgress'

const NOTHING: Saved = { attempts: [], revisions: [], lessons: [], episodes: [] }
const rowsOf = (saved = NOTHING) => cards.map((card): Row => ({ ...card, ...kinds[card.kind]!.progress(card, saved) }))
const tab = (track: string, name: string, saved?: Saved) => tabsOf(track, rowsOf(saved)).find((t) => t.tab === name)

// A topic of its own, so that this test does not change with the content.
const card = (kind: string, slug: string, order: number, more: Partial<Card> = {}): Card => ({ track: 'test', kind, slug, order, path: `/test/${kind}/${slug}`, title: slug, ...more })
const own = [
  card('problems', 'easy', 1, { difficulty: 'Refresher' }), card('problems', 'hard', 2, { difficulty: 'Advanced' }),
  card('designs', 'design-long', 1, { difficulty: 'Refresher', stops: ['Learn', 'Simulate', 'Build', 'Draw', 'Interview'] }),
  card('designs', 'design-short', 2, { difficulty: 'Refresher', stops: ['Learn', 'Draw', 'Interview'] }),
]
beforeAll(() => {
  tracks.test = { title: 'Test', order: 9, roles: ['frontend'], colour: 'teal', promise: '', doodle: [] }
  cards.push(...own)
})
afterAll(() => {
  delete tracks.test
  cards.splice(cards.indexOf(own[0]!), own.length)
})

test('every exercise appears in a tab of its topic', () => {
  for (const track of Object.keys(tracks)) {
    const shown = new Set(tabsOf(track, rowsOf()).flatMap((t) => t.rows.map((row) => row.slug)))
    for (const card of cards.filter((c) => c.track === track)) expect(shown, card.path).toContain(card.slug)
  }
})

test('the hard ones have a tab of their own', () => {
  expect(tab('test', 'practice')!.rows.map((row) => row.slug)).toContain('easy')
  expect(tab('test', 'practice')!.rows.map((row) => row.slug)).not.toContain('hard')
  expect(tab('test', 'advanced')!.rows.map((row) => row.slug)).toContain('hard')
})

test('tabs keep their order, and an empty one does not show', () => {
  expect(tabsOf('test', rowsOf()).map((t) => t.tab)).toEqual(['practice', 'advanced', 'learn', 'examples'])
  const names = Object.keys(TABS)
  for (const track of Object.keys(tracks)) {
    const shown = tabsOf(track, rowsOf()).map((t) => names.indexOf(t.tab))
    expect(shown, track).toEqual(shown.toSorted((a, b) => a - b))
  }
})

test('every topic that is there begins with practice', () => {
  for (const [track, { soon }] of Object.entries(tracks)) if (!soon) expect(tabsOf(track, rowsOf())[0]!.tab, track).toBe('practice')
  expect(tabsOf('javascript', rowsOf()).map((t) => t.tab)).toEqual(['practice', 'output', 'advanced', 'rapid', 'path', 'watch', 'learn'])
})

test('questions and links to other pages are enough for a tab', () => {
  tracks.test!.resources = [{ tab: 'watch', title: 'A talk', about: '', to: 'https://example.com' }]
  own[0]!.questionCount = 3
  expect(tabsOf('test', rowsOf()).map((t) => t.tab)).toEqual(['practice', 'advanced', 'rapid', 'watch', 'learn', 'examples'])
  delete tracks.test!.resources
  delete own[0]!.questionCount
})

test('a note opens a design at the first step of its tab that is not done', () => {
  const lesson = { slug: 'design-long', learned: true, simulated: true }
  const saved = { ...NOTHING, lessons: [lesson] } as Saved
  const find = (name: string) => tab('test', name, saved)!.rows.find((row) => row.slug === 'design-long')!
  expect(find('learn')).toMatchObject({ done: true, label: 'Finished', path: '/test/designs/design-long?step=learn' })
  expect(find('practice')).toMatchObject({ done: false, started: true, label: '1 of 2 steps', path: '/test/designs/design-long?step=build' })
  expect(find('advanced')).toMatchObject({ done: false, started: false, label: 'New', path: '/test/designs/design-long?step=draw' })
})

test('a finished example is a page of its own, and nothing counts there', () => {
  const { rows, sections } = tab('test', 'examples', { ...NOTHING, attempts: [{ missionId: 'design-long', stage: 2, passed: 1, total: 1 }] } as unknown as Saved)!
  expect(rows).toMatchObject([{ slug: 'design-long', path: '/test/designs/design-long?step=solution', label: 'Shows the solution', done: false }])
  expect(nextOf(rows)).toBe(undefined)
  expect(sections[0]!.groups[0]!.about).toBe('')
})

test('a design without a step does not appear where only that step belongs', () => {
  expect(tab('test', 'practice')!.rows.map((row) => row.slug)).not.toContain('design-short')
  expect(tab('test', 'advanced')!.rows.map((row) => row.slug)).toContain('design-short')
})

test('links to other pages are complete', () => {
  for (const { resources = [] } of Object.values(tracks)) {
    for (const { to, title, about } of resources) {
      expect(to, title).toMatch(/^(\/|https:\/\/)/)
      expect(title && about, to).toBeTruthy()
    }
  }
})
