import { afterAll, beforeAll, expect, test } from 'vitest'
import { paths, type Station } from './path'
import { today } from './today'
import type { Row } from './useProgress'

const row = (track: string, slug: string, more: Partial<Row> = {}): Row => ({ track, kind: 'problems', slug, path: `/${slug}`, title: slug, order: 1, difficulty: 'Intermediate', label: 'New', started: false, open: false, done: false, ...more })
const monday = new Date(2026, 11, 28, 9).getTime()
const day = 86_400_000
const plan = (rows: Row[], { skipped = [] as string[], now = monday } = {}) => {
  const { main, other, due } = today(rows, skipped, ['frontend'], now)
  return { main: main?.next?.slug, other: other?.next?.slug, due: due.map((r) => r.slug) }
}

// Short paths, so that this test does not change with the content.
const real = { ...paths }
const path = (...steps: string[]): Station[] => [{ title: 'A', steps }]
beforeAll(() => void Object.assign(paths, { javascript: path('js-1', 'js-2'), react: path('react-1', 'react-2'), 'system-design': path('design-1') }))
afterAll(() => void Object.assign(paths, real))
const js = [row('javascript', 'js-1'), row('javascript', 'js-2')]
const react = [row('react', 'react-1'), row('react', 'react-2')]
const design = [row('system-design', 'design-1')]

test('a new visitor begins with the first topic', () => {
  expect(plan([...js, ...react])).toEqual({ main: 'js-1', other: 'react-1', due: [] })
})

test('you stay in the topic that you have begun, until it is finished', () => {
  expect(plan([...js, { ...react[0]!, done: true, open: true }, react[1]!])).toMatchObject({ main: 'react-2', other: 'js-1' })
  expect(plan([...js, ...react.map((r) => ({ ...r, done: true, open: true }))])).toMatchObject({ main: 'js-1', other: undefined })
  expect(plan([...js, ...react], { skipped: ['js-1'] }).main).toBe('js-2')
})

test('the other topics take turns, and stay the same for one day', () => {
  const at = (now: number) => plan([...js, ...react, ...design], { now }).other
  expect([at(monday), at(monday + day)].toSorted()).toEqual(['design-1', 'react-1'])
  expect(at(monday + 2 * day)).toBe(at(monday))
  expect(at(monday + 14 * 3_600_000)).toBe(at(monday))
})

test('two to revise are enough, and they are no new task', () => {
  const again = { due: true, done: true }
  expect(plan([...js, ...['a', 'b', 'c'].map((slug) => row('javascript', slug, again))])).toEqual({ main: 'js-1', other: undefined, due: ['a', 'b'] })
})

test('a plate that is not on the bar brings nothing', () => {
  expect(today([...react.map((r) => ({ ...r, due: true })), ...js], [], ['testing'], monday)).toMatchObject({ due: [], ways: [{ track: 'javascript' }] })
})

test('when everything is done, there is nothing left to suggest', () => {
  expect(plan(js.map((r) => ({ ...r, done: true, open: true })))).toEqual({ main: undefined, other: undefined, due: [] })
})
