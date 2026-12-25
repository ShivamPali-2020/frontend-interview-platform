import { expect, test } from 'vitest'
import { begin, isTime, later } from './support'

const noon = new Date(2026, 11, 25, 12).getTime()
const day = 86_400_000

test('what you solved before the reminder existed does not count', () => {
  expect(isTime(31, begin(31), noon)).toBe(false)
  expect(isTime(35, begin(31), noon)).toBe(false)
  expect(isTime(36, begin(31), noon)).toBe(true)
})

test('every "Not now" doubles the distance, up to 20', () => {
  const once = later(5, begin(0), noon)
  expect(isTime(14, once, noon + day)).toBe(false)
  expect(isTime(15, once, noon + day)).toBe(true)
  const twice = later(15, once, noon + day)
  expect(twice.distance).toBe(20)
  expect(later(35, twice, noon).distance).toBe(20)
})

test('it comes at most once a day, and never after "Never again"', () => {
  const once = later(5, begin(0), noon)
  expect(isTime(50, once, noon + 60_000)).toBe(false)
  expect(isTime(50, once, noon + day)).toBe(true)
  expect(isTime(50, { ...once, ended: true }, noon + 9 * day)).toBe(false)
})
