import { expect, test } from 'vitest'
import { proves, runWith } from '@/kinds/designs/testing'
import match, { behindAt, seenAt, sharpAt, stoodAt, type Props } from './simulate'

proves(match, {
  frozen: { quality: 'best' },
  smooth: { quality: 'auto', ahead: 24 },
  close: { quality: 'auto', length: 2, ahead: 10, score: 'picture' },
})

const auto = { quality: 'auto' } as const
const stood = (settings: Partial<Props['settings']>) => {
  const run = runWith(match, settings)
  return stoodAt(run, run.end)
}

test('the picture never runs ahead of the stadium, and never backwards', () => {
  for (const settings of [{}, auto, { ...auto, length: 1, ahead: 2 }, { quality: 'best', line: 1 }] as const) {
    const run = runWith(match, settings)
    for (let t = 1; t <= run.end; t++) {
      expect(seenAt(run, t)).toBeLessThan(t)
      expect(seenAt(run, t)).toBeGreaterThanOrEqual(seenAt(run, t - 1))
    }
  }
})

test('every second without a picture puts you further behind', () => {
  const run = runWith(match, { quality: 'best' })
  expect(stoodAt(run, run.end)).toBeGreaterThan(5)
  // The wait for the very first piece comes on top.
  const wait = run.halts[0]!.until
  expect(behindAt(run, run.end) - behindAt(run, 0)).toBeCloseTo(stoodAt(run, run.end) + wait, 0)
})

test('the smallest picture never stands still, and is never sharp', () => {
  const run = runWith(match, { quality: 'low', line: 3 })
  expect(stoodAt(run, run.end)).toBe(0)
  expect(sharpAt(run, run.end)).toBe(0)
})

test('short pieces need a smaller store', () => {
  expect(stood({ ...auto, length: 1, ahead: 4 })).toBe(0)
  expect(stood({ ...auto, length: 2, ahead: 4 })).toBeGreaterThan(1)
  expect(stood({ ...auto, length: 6, ahead: 4 })).toBeGreaterThan(5)
})
