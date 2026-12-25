import { expect, test } from 'vitest'
import { proves, runWith } from '@/kinds/designs/testing'
import product from './simulate'

const small = { photo: 'modern', near: true } as const

proves(product, {
  dead: { how: 'prebuilt', photo: 'modern', script: 1000 },
  photo: { how: 'prebuilt', ...small },
  second: { how: 'stream', ...small, first: true, script: 200 },
})

test('the server alone does not save a photo from the camera', () => {
  expect(runWith(product, { how: 'server' }).photo).toBeGreaterThan(15_000)
  expect(runWith(product, { how: 'server' }).seen).toBeLessThan(runWith(product).seen / 2)
})

test('an empty page cannot send its photo first', () => {
  const [normal, first] = [false, true].map((first) => runWith(product, { ...small, first }))
  expect(first!.photo).toBe(normal!.photo)
  expect(runWith(product, { how: 'server', ...small, first: true }).photo).toBeLessThan(runWith(product, { how: 'server', ...small }).photo)
})

test('bit by bit, nobody waits for the reviews', () => {
  const [server, stream] = (['server', 'stream'] as const).map((how) => runWith(product, { how, ...small }))
  expect(server!.seen - stream!.seen).toBeGreaterThan(500)
})
