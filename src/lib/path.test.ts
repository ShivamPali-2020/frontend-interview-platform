import { afterAll, beforeAll, expect, test } from 'vitest'
import { pathOf, paths, stepsOf, timeOf } from './path'
import type { Saved } from './progress'
import { cards, kinds, type Card } from './registry'
import type { Row } from './useProgress'

const NOTHING: Saved = { attempts: [], revisions: [], lessons: [], episodes: [] }
const rowsOf = (saved: Partial<Saved> = {}) => cards.map((card): Row => ({ ...card, ...kinds[card.kind]!.progress(card, { ...NOTHING, ...saved }) }))

// A topic of its own, so that this test does not change with the content.
const card = (kind: string, slug: string, more: Partial<Card> = {}): Card => ({ track: 'test', kind, slug, order: 1, path: `/test/${kind}/${slug}`, title: slug, ...more })
const own = [
  card('videos', 'series', { author: 'Somebody', seasons: [{ title: '1', playlist: '', videos: [{ ep: 1, id: 'one', title: 'One', length: '4:54' }, { id: 'party', title: 'A party', length: '1:00' }] }, { title: '2', playlist: '', videos: [{ ep: 1, id: 'two', title: 'Two', length: '1:09:21' }] }] }),
  card('problems', 'first', { minutes: 40 }), card('problems', 'second', { minutes: 5 }),
]
beforeAll(() => {
  paths.test = [{ title: 'A', steps: ['series/1-2', 'first'] }, { title: 'B', steps: ['second', 'nobody-has-this'] }]
  cards.push(...own)
})
afterAll(() => {
  delete paths.test
  cards.splice(cards.indexOf(own[0]!), own.length)
})
const watched = (id: string) => ({ url: `https://www.youtube.com/watch?v=${id}`, done: true })
const ran = (missionId: string, passed: number) => ({ missionId, stage: 2, passed, total: 1, at: 1 })

test('every exercise of a topic stands in its path exactly once', () => {
  const rows = rowsOf()
  const stackless = Object.keys(paths).filter((track) => track !== 'test')
  // As soon as a topic has exercises, it has a path.
  expect(stackless.toSorted()).toEqual([...new Set(cards.filter((c) => c.track !== 'test').map((c) => c.track))].toSorted())
  for (const track of stackless) {
    const names = paths[track]!.flatMap((station) => station.steps)
    // A step that leads nowhere would vanish without a word.
    for (const name of names) expect(stepsOf(name, rows).every(Boolean) && stepsOf(name, rows).length, `${track}: ${name}`).toBeGreaterThan(0)
    const steps = names.flatMap((name) => stepsOf(name, rows)).map((step) => step.slug)
    expect(steps.filter((slug, i) => steps.indexOf(slug) !== i), track).toEqual([])
    expect(steps.filter((slug) => cards.some((c) => c.slug === slug)).toSorted(), track).toEqual(cards.filter((c) => c.track === track && c.kind !== 'videos').map((c) => c.slug).toSorted())
  }
})

test('in every station, what teaches comes first', () => {
  for (const track of Object.keys(paths)) {
    for (const { title, steps } of pathOf(track, rowsOf(), []).stations) {
      const teaches = steps.map((step) => !!kinds[step.kind]!.teaches)
      expect(teaches, `${track}: ${title}`).toEqual(teaches.toSorted((a, b) => Number(b) - Number(a)))
    }
  }
})

test('the paths of JavaScript and CSS have the whole series and all exercises', () => {
  const sizes = (track: string) => { const { stations, steps } = pathOf(track, rowsOf(), []); return [stations.length, steps.length] }
  expect([sizes('javascript'), sizes('css')]).toEqual([[10, 64], [8, 29]])
})

test('a video is a step of its own, counted through all seasons and without the extras', () => {
  const { stations, next, task, at } = pathOf('test', rowsOf(), [])
  expect(stations[0]!.steps.map((step) => [step.slug, step.title, step.minutes, step.path])).toEqual([
    ['one', 'One', 5, '/test/videos/series?v=one'], ['two', 'Two', 69, '/test/videos/series?v=two'], ['first', 'first', 40, '/test/problems/first'],
  ])
  expect(stations.map((station) => [station.steps.length, station.minutes])).toEqual([[3, 114], [1, 5]])
  expect([next?.slug, at]).toEqual(['one', 0])
  // For a day that begins with practice, the videos can wait.
  expect(task?.slug).toBe('first')
})

test('the next step is the first one that you have neither done nor skipped nor given up', () => {
  const at = (saved: object, skipped: string[] = []) => { const { next, at } = pathOf('test', rowsOf(saved as Saved), skipped); return [next?.slug, at] }
  expect(at({ episodes: [watched('one')] })).toEqual(['two', 0])
  expect(at({ episodes: [watched('one')] }, ['two'])).toEqual(['first', 0])
  // Somebody gave up, and it comes back in some days.
  expect(at({ revisions: [{ missionId: 'first', intervalDays: 1, dueAt: Date.now() + 9e8 }] }, ['one', 'two'])).toEqual(['second', 1])
  // What you have started comes first, even if it is further on.
  expect(at({ attempts: [ran('second', 0)] })).toEqual(['second', 1])
  expect(at({ attempts: [ran('first', 1), ran('second', 1)] }, ['one', 'two'])).toEqual([undefined, -1])
})

test('a skipped step is not done, and a done one is not skipped', () => {
  const { steps, stations } = pathOf('test', rowsOf({ episodes: [watched('one')] } as unknown as Saved), ['one', 'two', 'first'])
  expect(steps.map((step) => [step.done, step.skipped])).toEqual([[true, false], [false, true], [false, true], [false, false]])
  expect(stations.map((station) => station.behind)).toEqual([true, false])
})

test('times are easy to read', () => {
  expect([5, 60, 129].map(timeOf)).toEqual(['5 min', '1 h', '2 h 9 min'])
})
