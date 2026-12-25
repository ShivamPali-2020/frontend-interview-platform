import { expect, test } from 'vitest'
import { proves, runWith } from '@/kinds/designs/testing'
import search from './simulate'

const worst = { delay: 1000, spread: 100 }

proves(search, {
  lie: { spread: 60 },
  honest: { ...worst, rule: 'forward' },
  cheap: { wait: 200, keep: true },
})

test('a long pause alone does not make the worst network honest', () => {
  expect(runWith(search, { ...worst, wait: 500 }).always).toBe(false)
  expect(runWith(search, { ...worst, rule: 'newest' }).always).toBe(true)
})

test('on a slow network, "only the last question" shows nothing while they type', () => {
  const [newest, forward] = (['newest', 'forward'] as const).map((rule) => runWith(search, { delay: 1000, rule }).tap)
  expect(newest).toBeGreaterThan(2500)
  expect(forward).toBeLessThan(1500)
})

test('a longer pause saves requests, and the list comes later', () => {
  const [none, short, long] = [0, 200, 400].map((wait) => runWith(search, { wait }))
  expect([none, short, long].map((run) => run!.requests.length)).toEqual([15, 9, 2])
  expect(long!.tap).toBeGreaterThan(4 * short!.tap)
})
