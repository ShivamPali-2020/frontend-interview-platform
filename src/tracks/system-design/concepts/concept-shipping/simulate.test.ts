import { expect, test } from 'vitest'
import { proves, runWith } from '@/kinds/designs/testing'
import shipping, { SHIP } from './simulate'

proves(shipping, {
  many: { first: 100, sees: 'mail', back: 'build' },
  few: { first: 5, sees: 'alarm', back: 'flag' },
  nobody: { first: 5, sees: 'alarm', back: 'flag', keep: true },
})

test('a small group only helps if somebody looks', () => {
  const hurt = (sees: 'mail' | 'alarm') => runWith(shipping, { first: 5, sees, back: 'old' }).hurt.at(-1)!
  expect(hurt('mail')).toBeGreaterThan(300)
  expect(hurt('alarm')).toBeLessThan(15)
})

test('a small group also makes the alarm slower', () => {
  const [small, large] = [1, 100].map((first) => runWith(shipping, { first }).noticed - SHIP)
  expect(small).toBeGreaterThan(large! * 10)
})
