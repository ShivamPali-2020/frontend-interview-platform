import { folderOf, perCard, type Files } from '@/lib/content'
import type { Card } from '@/lib/registry'
import type { AppBrief } from '.'

export type App = Card & AppBrief & { starter: Files; tests: string }

export const loadApp = perCard(async (card): Promise<App> => {
  const folder = folderOf(card)
  const [brief, starter, tests] = await Promise.all([folder.brief<AppBrief>(), folder.files('starter'), folder.text('tests.js')])
  return { ...card, ...brief, starter, tests }
})

/** On its own, so that the browser gets it only when you may see it. */
export const loadSolution = perCard(async (card) => {
  const [{ starter, locked }, solution] = await Promise.all([loadApp(card), folderOf(card).files('solution')])
  // In the repository these re-export the starter version, so that types resolve.
  for (const file of locked) solution[file] = starter[file]!
  return solution
})
