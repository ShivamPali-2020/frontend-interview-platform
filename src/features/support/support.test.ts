import { expect, test } from 'vitest'
import { begin, isFull, isTime, later, load, PLATES, sumOf, upiLink } from './support'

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

const [chai, samosa, coffee, , pizza] = PLATES

test('every plate goes to the lighter side, with the heaviest next to the grip', () => {
  expect(load([])).toEqual([[], []])
  expect(load([chai])).toEqual([[chai], []])
  expect(load([pizza, chai, samosa, coffee])).toEqual([[pizza], [coffee, samosa, chai]])
  const many = Array.from({ length: 10 }, () => chai)
  expect(load([pizza, ...many.slice(1)]).map((side) => side.length)).toEqual([5, 5])
  expect([isFull(many), isFull(many.slice(1)), sumOf([chai, pizza])]).toEqual([true, false, 520])
})

test('the link to pay has the fields that the specification of UPI wants', () => {
  const link = new URL(upiLink(140))
  expect([link.protocol, link.host]).toEqual(['upi:', 'pay'])
  expect(Object.fromEntries(link.searchParams)).toEqual({ pa: expect.stringMatching(/^[\w.-]+@[a-z]+$/), pn: expect.any(String), tn: 'Engineering Gym', cu: 'INR', am: '140.00' })
  expect(upiLink(140)).not.toMatch(/[+ ]/)
  // Without an amount, the app asks for it.
  expect(new URL(upiLink()).searchParams.has('am')).toBe(false)
})
