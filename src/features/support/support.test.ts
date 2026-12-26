import { expect, test } from 'vitest'
import { isFull, isTime, load, PLATES, platesOf, rest, sumOf, upiLink } from './support'

const noon = new Date(2026, 11, 25, 12).getTime()
const day = 86_400_000

test('the note comes after every five solved problems, all days together', () => {
  expect([4, 5].map((solved) => isTime(solved, undefined, noon))).toEqual([false, true])
  const once = rest(5, 1, noon)
  expect([5, 9, 10, 11].map((solved) => isTime(solved, once, noon + 3 * day))).toEqual([false, false, true, true])
  // Whoever left it there until the seventh problem gets the next one at ten all the same.
  expect(isTime(10, rest(7, 1, noon), noon + day)).toBe(true)
})

test('"Not today" lasts until midnight, and whoever has helped is not asked for a month', () => {
  const midnight = new Date(2026, 11, 26).getTime()
  expect([midnight - 1, midnight].map((now) => isTime(10, rest(5, 1, noon), now))).toEqual([false, true])
  expect([29, 30].map((days) => isTime(50, rest(5, 30, noon), noon + days * day))).toEqual([false, true])
})

test('what the first version of the note saved does not keep it away', () => {
  expect(isTime(5, { solved: 0, distance: 5, at: 0 } as { solved: number }, noon)).toBe(true)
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

test('names from the server become plates again, and unknown ones are left out', () => {
  expect(platesOf('Chai,Coffee,Chai')).toEqual([chai, coffee, chai])
  expect([null, '', 'Gold,Chai'].map(platesOf)).toEqual([[], [], [chai]])
})
