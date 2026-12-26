import { expect, test } from 'vitest'
import { proves, runWith } from '@/kinds/designs/testing'
import cache from './simulate'

proves(cache, {
  broken: { files: 'year' },
  quiet: { files: 'hash', cdn: 60 },
  both: { files: 'hash', cdn: 600, tell: true },
})

test('the same name with a question each time is never broken, unless the page itself is an old copy', () => {
  const broken = (cdn: number) => runWith(cache, { files: 'ask', cdn }).broken.at(-1)!
  expect(broken(0)).toBe(0)
  expect(broken(1800)).toBeGreaterThan(1000)
})

test('a browser that keeps the page shows the old one, although the CDN has heard the news', () => {
  const { looks, now, old } = runWith(cache, { files: 'hash', cdn: 600, tell: true, browser: 3600 })
  expect(old.at(-1)).toBe(0)
  expect(looks.some(({ at, page }) => page < now(at))).toBe(true)
})
