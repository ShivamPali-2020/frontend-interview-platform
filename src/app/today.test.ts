import { expect, test } from 'vitest'
import type { Row } from '@/lib/useProgress'
import { today } from './today'

const row = (slug: string, more: Partial<Row> = {}): Row => ({ track: 'javascript', kind: 'problems', slug, path: `/${slug}`, title: slug, order: 1, difficulty: 'Intermediate', label: 'New', started: false, open: false, done: false, ...more })
const chapter = (slug: string, more: Partial<Row> = {}) => row(slug, { kind: 'chapters', difficulty: undefined, part: 1, ...more })
const monday = new Date(2026, 11, 28, 9).getTime()
const day = 86_400_000

test('what you have started comes first', () => {
  const { main, chapter: next } = today([row('new'), row('started', { started: true }), chapter('one'), chapter('two', { started: true })], monday)
  expect(main?.slug).toBe('started')
  expect(next?.slug).toBe('two')
})

test('the kinds of problems take turns, and stay the same for one day', () => {
  const rows = [row('js-1'), row('js-2'), row('app-1', { kind: 'apps' }), row('app-2', { kind: 'apps' })]
  const at = (time: number) => today(rows, time).main!.slug
  expect([at(monday), at(monday + day)].toSorted()).toEqual(['app-1', 'js-1'])
  expect(at(monday + 2 * day)).toBe(at(monday))
  expect(at(monday + 14 * 3_600_000)).toBe(at(monday))
})

test('solved, revealed and due problems are no main problem, and two to revise are enough', () => {
  const { main, due } = today([row('solved', { open: true, done: true }), row('revealed', { open: true }), ...['a', 'b', 'c'].map((slug) => row(slug, { due: true, open: true, done: true })), row('next')], monday)
  expect(main?.slug).toBe('next')
  expect(due.map((r) => r.slug)).toEqual(['a', 'b'])
})

test('when everything is done, there is nothing left to suggest', () => {
  expect(today([row('solved', { open: true, done: true }), chapter('one', { done: true })], monday)).toEqual({ main: undefined, due: [], chapter: undefined })
})
