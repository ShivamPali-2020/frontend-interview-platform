import { expect, test } from 'vitest'
import type { Answer } from '@/lib/db'
import { cards } from '@/lib/registry'
import type { Asked } from './load'
import { roundOf } from './round'

const pool = Array.from({ length: 30 }, (_, i): Asked => ({ card: cards[0]!, question: { level: 'Core', q: `question ${i}`, a: 'answer' } }))
const rate = (from: number, to: number, known: boolean): Answer[] => pool.slice(from, to).map(({ question }) => ({ question: question.q, known }))
const count = (round: Asked[], answers: Answer[]) => round.filter(({ question }) => answers.some((a) => a.question === question.q)).length

test('a round has ten different questions', () => {
  expect(new Set(roundOf(pool, []).map(({ question }) => question.q)).size).toBe(10)
  expect(roundOf(pool.slice(0, 6), [])).toHaveLength(6)
})

test('missed questions come back, but new ones have room, too', () => {
  const missed = rate(0, 12, false)
  expect(count(roundOf(pool, missed), missed)).toBe(4)
})

test('what you know comes last', () => {
  const known = rate(0, 25, true)
  expect(count(roundOf(pool, known), known)).toBe(5)
  const [missed, rest] = [rate(0, 7, false), rate(7, 30, true)]
  expect(count(roundOf(pool, [...missed, ...rest]), missed)).toBe(7)
})

test('questions with code are not for a quick round', () => {
  const coded = pool.map((asked, i) => (i < 25 ? { ...asked, question: { ...asked.question, more: 'code' } } : asked))
  expect(roundOf(coded, [])).toHaveLength(5)
})
