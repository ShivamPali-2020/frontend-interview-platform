import { expect, test } from 'vitest'
import { proves, runWith } from '@/kinds/designs/testing'
import rendering, { oldBy } from './simulate'

proves(rendering, {
  queue: { visits: 100 },
  stranger: { mine: 'copy' },
  right: { front: 'copy', article: 'copy', visits: 200 },
})

test('a copy is never old for a minute, and a build is old for longer than it takes', () => {
  const ages = Array.from({ length: 600 }, (_, t) => [oldBy('front', 'copy', t), oldBy('front', 'build', t)] as const)
  expect(Math.max(...ages.map(([copy]) => copy))).toBeLessThan(60)
  expect(Math.max(...ages.map(([, build]) => build))).toBeGreaterThan(480)
})

test('in the browser, the first words are late, however few people come', () => {
  const run = runWith(rendering, { front: 'browser', article: 'browser', visits: 5 })
  expect(run.slowest(10)).toBeGreaterThan(2)
  expect(run.oldest(599)).toBe(0)
})
