import { folderOf, perCard } from '@/lib/content'
import type { Card } from '@/lib/registry'
import { parseTeaching, type Teaching } from '@/lib/teaching'
import type { DesignBrief } from '.'
import type { AnySimulation, AnyStage } from './simulation'

const simulations = import.meta.glob<AnySimulation>('/src/tracks/*/designs/*/simulate.ts', { import: 'default' })
const stages = import.meta.glob<AnyStage>('/src/tracks/*/designs/*/Stage.tsx', { import: 'default' })

export type Design = Card & Omit<DesignBrief, 'build'> & { lesson: Teaching; markdown: string }

export const loadDesign = perCard(async (card): Promise<Design> => {
  const folder = folderOf(card)
  const [brief, markdown] = await Promise.all([folder.brief<DesignBrief>(), folder.text('learn.md')])
  return { ...brief, ...card, lesson: parseTeaching(markdown), markdown }
})

export const loadSimulator = perCard(async ({ track, slug }) => {
  const folder = `/src/tracks/${track}/designs/${slug}`
  const [simulation, Stage] = await Promise.all([simulations[`${folder}/simulate.ts`]!(), stages[`${folder}/Stage.tsx`]!()])
  return { simulation, Stage }
})
