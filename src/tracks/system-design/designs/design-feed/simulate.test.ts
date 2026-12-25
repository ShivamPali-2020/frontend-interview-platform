import { expect, test } from 'vitest'
import { proves, runWith } from '@/kinds/designs/testing'
import feed, { momentOf } from './simulate'

const hurry = { thumb: 4, delay: 1000 }
const atEnd = (turned: Parameters<typeof runWith<typeof feed.knobs, ReturnType<typeof feed.run>>>[1]) => {
  const run = runWith(feed, turned)
  return momentOf(run, run.end)
}

proves(feed, {
  twice: { fresh: 10 },
  smooth: { ...hurry, ahead: 8 },
  light: { ...hurry, fresh: 20, ahead: 8, way: 'cursor', virtual: true },
})

test('with numbers, the posts that come twice are the new ones', () => {
  const run = runWith(feed, { fresh: 30, ahead: 5 })
  const shift = Math.floor((run.requests.findLast((r) => r.arrives <= run.end)!.at * 30) / 60)
  expect(run.twice.size).toBe(shift)
  expect(new Set(run.posts).size).toBe(run.posts.length - shift)
  expect(runWith(feed, { fresh: 30, way: 'cursor' }).twice.size).toBe(0)
})

test('larger answers mean fewer requests, a later start, and more waste', () => {
  const [small, large] = [10, 50].map((page) => ({ ...atEnd({ page, ahead: 8 }), run: runWith(feed, { page, ahead: 8 }) }))
  expect(large!.run.requests.length).toBeLessThan(small!.run.requests.length / 3)
  expect(large!.run.first).toBeGreaterThan(2 * small!.run.first)
  // What lies there for nothing, on average over the two minutes.
  const waste = ({ run }: typeof small & {}) => run.steps.reduce((sum, { loaded, top }) => sum + loaded - top, 0) / run.steps.length
  expect(waste(large!)).toBeGreaterThan(2 * waste(small!))
})
