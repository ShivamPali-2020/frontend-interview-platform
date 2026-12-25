import { expect, test } from 'vitest'
import { proves, runWith } from '@/kinds/designs/testing'
import sale, { insideOf, ROOM, SEATS } from './simulate'

proves(sale, {
  crash: { fans: 2 },
  sold: { fans: 15, room: true, rate: 6000, hold: 5 },
  fair: { fans: 15, room: true, rate: 6000, hold: 5, key: true },
})

const good = { fans: 15, room: true, rate: 6000, hold: 5, key: true } as const

test('nobody gets lost, and no seat is sold twice', () => {
  for (const settings of [{}, good, { ...good, hold: 1 }, { ...good, rate: 20_000 }, { fans: 2 }]) {
    for (const { held, sold, paying } of runWith(sale, settings).moments) {
      expect(held + sold, JSON.stringify(settings)).toBeLessThanOrEqual(SEATS + 1)
      expect(Math.min(held, sold, paying)).toBeGreaterThan(-1)
    }
  }
})

test('a door that is too wide does not protect the shop, and one that is too narrow takes all night', () => {
  const busiest = (rate: number) => Math.max(...runWith(sale, { ...good, rate }).moments.map(insideOf))
  expect(busiest(6000)).toBeLessThan(ROOM)
  expect(busiest(12_000)).toBeGreaterThan(ROOM)
  expect(runWith(sale, { ...good, rate: 1000 }).soldOut).toBe(Infinity)
})

test('a short hold throws people out, and a long one keeps empty seats', () => {
  const last = (hold: number) => runWith(sale, { ...good, hold }).moments.at(-1)!
  expect(last(2).thrown).toBeGreaterThan(10_000)
  expect(last(4).thrown).toBeCloseTo(0)
  expect(runWith(sale, { ...good, hold: 12 }).soldOut).toBeGreaterThan(runWith(sale, good).soldOut + 10)
})
