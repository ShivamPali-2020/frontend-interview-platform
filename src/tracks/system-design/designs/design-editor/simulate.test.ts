import { expect, test } from 'vitest'
import { proves, runWith } from '@/kinds/designs/testing'
import evening, { goneAt, lookOf, textOf } from './simulate'

proves(evening, {
  lost: { people: 2 },
  different: { people: 2, send: 'position' },
  same: { people: 4, send: 'name', delay: 1500 },
})

const headlines = (settings: object) => {
  const run = runWith(evening, settings)
  return Array.from({ length: run.people }, (_, who) => textOf(lookOf(run, who, run.end).letters))
}

test('with names, everybody ends with the same good headline', () => {
  for (const delay of [100, 300, 1000, 2000]) for (const speed of [1, 4, 8]) {
    expect(headlines({ people: 4, send: 'name', delay, speed }), JSON.stringify({ delay, speed })).toEqual(Array(4).fill('Heavy Rain ends cup play in Pune'))
  }
})

test('alone, every way of sending works', () => {
  for (const send of ['text', 'position', 'name']) expect(headlines({ send })).toEqual(['Heavy Rain stops play'])
})

test('nobody waits for their own letters', () => {
  const run = runWith(evening, { people: 2, send: 'name', delay: 2000 })
  for (const { at, letter } of run.typed) expect(textOf(lookOf(run, letter.by, at).letters)).toContain(letter.char)
  expect(goneAt(run, run.end)).toBe(0)
})
