import { expect, test } from 'vitest'
import { proves, runWith } from '@/kinds/designs/testing'
import live, { lostBy } from './simulate'

proves(live, {
  empty: { every: 1, people: 50_000 },
  lost: { way: 'sse', gap: 12, resume: true },
  write: { way: 'socket', gap: 12, resume: true, write: true },
})

test('whoever asks again and again misses nothing, and is late', () => {
  const run = runWith(live, { gap: 15 })
  expect(lostBy(run, run.end)).toBe(0)
  expect(run.late(run.end)).toBeGreaterThan(10)
})

test('an open line brings news at once, and loses what is said during a gap', () => {
  for (const way of ['long', 'sse', 'socket'] as const) {
    const run = runWith(live, { way, gap: 15 })
    expect(run.news[0]!.seen - run.news[0]!.at).toBeLessThan(0.2)
    expect(lostBy(run, run.end)).toBeGreaterThan(2)
  }
})

test('with a stream, what people write is a request of its own', () => {
  expect(runWith(live, { way: 'sse', write: true }).requests).toBeGreaterThan(0)
  expect(runWith(live, { way: 'socket', write: true }).requests).toBe(0)
})
