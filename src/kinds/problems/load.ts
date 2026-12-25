import { folderOf, perCard } from '@/lib/content'
import type { Card } from '@/lib/registry'
import type { ProblemBrief } from '.'

export type Problem = Card & ProblemBrief & { starter: string; tests: string }

export const loadProblem = perCard(async (card): Promise<Problem> => {
  const folder = folderOf(card)
  const [brief, starter, tests] = await Promise.all([folder.brief<ProblemBrief>(), folder.text('starter.js'), folder.text('tests.js')])
  return { ...card, ...brief, starter, tests }
})

/** On its own, so that the browser gets it only when you may see it. */
export const loadSolution = perCard((card) => folderOf(card).text('solution.js'))
