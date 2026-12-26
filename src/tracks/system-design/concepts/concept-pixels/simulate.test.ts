import { expect, test } from 'vitest'
import { proves, runWith } from '@/kinds/designs/testing'
import pixels from './simulate'

proves(pixels, {
  white: { js: 200 },
  dead: { place: 'async', js: 10, inline: true },
  right: { place: 'defer', js: 200, css: 15, inline: true },
})

test('only a script that stops the reading delays the first picture', () => {
  const [head, defer, async] = (['head', 'defer', 'async'] as const).map((place) => runWith(pixels, { place, js: 300 }))
  expect(head!.seen).toBeGreaterThan(3000)
  expect([defer!.seen, async!.seen].every((at) => at < 1200)).toBe(true)
})

test('large CSS delays the first picture, wherever the script stands', () => {
  for (const place of ['end', 'defer'] as const) expect(runWith(pixels, { place, css: 150 }).seen).toBeGreaterThan(runWith(pixels, { place, css: 5 }).seen + 400)
})

test('with `defer`, the script always finds its button', () => {
  for (const js of [10, 100, 400]) expect(runWith(pixels, { place: 'defer', js }).found).toBe(true)
})
