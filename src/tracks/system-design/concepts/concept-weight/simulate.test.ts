import { expect, test } from 'vitest'
import { proves, runWith } from '@/kinds/designs/testing'
import weight from './simulate'

proves(weight, {
  heavy: { chat: 'now' },
  light: { cut: 'page', dates: false },
  release: { cut: 'apart', dates: false, ahead: true },
})

test('with one file, a small release costs as much as the first visit', () => {
  const { opened } = runWith(weight)
  expect([opened[1]!.kB, opened[2]!.kB, opened[3]!.kB]).toEqual([0, 0, opened[0]!.kB])
})

test('page by page, the door to the chart is slow, unless it was loaded before', () => {
  const [late, early] = [false, true].map((ahead) => { const { ready, at } = runWith(weight, { cut: 'page', ahead }).opened[2]!; return ready - at })
  expect(late).toBeGreaterThan(1.5)
  expect(early).toBe(0)
})
