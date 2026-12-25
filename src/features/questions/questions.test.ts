import { expect, test } from 'vitest'
import { parseOutput } from '@/features/output/load'
import { outputOf } from '@/lib/output'
import { tracks } from '@/lib/registry'
import { loadQuestions } from './load'

const questions = await loadQuestions()
const puzzles = (await Promise.all(Object.keys(tracks).map(async (track) => parseOutput((await outputOf(track)?.()) ?? '')))).flat()

test('every question is asked once, and leads to an exercise or an official page', () => {
  // Answers are saved by the text of the question.
  const texts = [...questions.map(({ question }) => question.q), ...puzzles.map(({ q }) => q)]
  expect(texts.filter((q, i) => texts.indexOf(q) !== i)).toEqual([])
  for (const { card, question } of questions) {
    expect(card?.path, question.q).toMatch(/^\/[a-z]|^https:\/\/developer\.mozilla\.org\/en-US\/docs\//)
    // Questions are asked without the course around them.
    expect(JSON.stringify(question), question.q).not.toContain('[[')
  }
})

test('the answer to a question is worth reading, and short enough to say it', () => {
  for (const { question } of questions.filter(({ question }) => question.level === 'Advanced')) expect(question.a.length, question.q).toBeGreaterThan(200)
  // Without code, it can come up in a round with a clock.
  for (const { question, group } of questions.filter(({ question, group }) => group && question.level !== 'Advanced')) expect(question.a.split(/\s+/).length, `${group}: ${question.q}`).toBeLessThan(150)
})
