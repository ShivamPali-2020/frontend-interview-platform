import { expect, test } from 'vitest'
import { parseOutput } from '@/features/output/load'
import { outputOf } from '@/lib/output'
import { tracks } from '@/lib/registry'
import { loadQuestions } from './load'

const questions = await loadQuestions()
const puzzles = (await Promise.all(Object.keys(tracks).map(async (track) => parseOutput((await outputOf(track)?.()) ?? '')))).flat()

test('every question is asked once, and belongs to a chapter or a design', () => {
  // Answers are saved by the text of the question.
  const texts = [...questions.map(({ question }) => question.q), ...puzzles.map(({ q }) => q)]
  expect(texts.filter((q, i) => texts.indexOf(q) !== i)).toEqual([])
  for (const { card, question } of questions) {
    expect(['chapters', 'designs'], question.q).toContain(card?.kind)
    // Questions are asked without the course around them.
    expect(JSON.stringify(question), question.q).not.toContain('[[')
  }
})

test('the answer to an advanced question is worth reading', () => {
  for (const { question } of questions.filter(({ question }) => question.level === 'Advanced')) expect(question.a.length, question.q).toBeGreaterThan(200)
})
