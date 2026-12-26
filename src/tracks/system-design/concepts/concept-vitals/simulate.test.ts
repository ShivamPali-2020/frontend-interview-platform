import { expect, test } from 'vitest'
import { proves, runWith } from '@/kinds/designs/testing'
import vitals from './simulate'

proves(vitals, {
  office: { place: true },
  average: { photo: 600, script: false },
  good: { photo: 300, script: false, work: 25, place: true },
})

test('a photo that a script puts into the page is late for everybody', () => {
  const [html, script] = [false, true].map((script) => runWith(vitals, { photo: 300, script }))
  expect(html!.visits.every((visit, i) => visit.lcp < script!.visits[i]!.lcp)).toBe(true)
  expect(script!.all.lcp - html!.all.lcp).toBeGreaterThan(900)
})

test('the laptop is always quicker than three quarters of the people', () => {
  for (const photo of [50, 800, 2000]) { const { laptop, all } = runWith(vitals, { photo }); expect(laptop.lcp < all.lcp && laptop.inp < all.inp).toBe(true) }
})
