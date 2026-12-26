import { expect, test } from 'vitest'
import { proves, runWith } from '@/kinds/designs/testing'
import data from './simulate'

proves(data, {
  chain: { rows: 30, trip: 320 },
  far: { way: 'one', rows: 20, trip: 400 },
  slow: { way: 'one', slow: 3040, apart: true },
})

test('one after the other, the trips add up, and at once they do not', () => {
  const [chain, together] = (['chain', 'together'] as const).map((way) => runWith(data, { way, rows: 5, trip: 400 }))
  expect(chain!.complete).toBe(7 * 440)
  expect(together!.complete).toBe(2 * 440)
})

test('with HTTP/1.1, the seventh question waits for a line', () => {
  const [old, now] = [false, true].map((http2) => runWith(data, { way: 'together', rows: 12, http2 }))
  expect(old!.asks.filter(({ waited }) => waited === 0).length).toBe(1 + 6)
  expect(now!.asks.every(({ waited }) => waited === 0)).toBe(true)
  expect(now!.complete).toBeLessThan(old!.complete)
})

test('one slow part holds up everything, until it stands apart', () => {
  const [all, apart] = [false, true].map((apart) => runWith(data, { way: 'one', slow: 3040, apart }))
  expect(all!.readable).toBeGreaterThan(3000)
  expect(apart!.readable).toBeLessThan(300)
})
