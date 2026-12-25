import { folderOf, perCard, type Files } from '@/lib/content'
import type { Card } from '@/lib/registry'
import { parseTeaching, type Teaching } from '@/lib/teaching'
import type { ChapterBrief } from '.'

/** `title` is the concept, `practiceTitle` belongs to the story, and `minutes` include the reading. */
export type Chapter = Card & Omit<ChapterBrief, 'title' | 'minutes' | 'order'> & Pick<Teaching, 'intro' | 'steps'> & { markdown: string; before: Files; after: Files; check: string }

export const loadBrief = (card: Card) => folderOf(card).brief<ChapterBrief>()

export const loadChapter = perCard(async (card): Promise<Chapter> => {
  const folder = folderOf(card)
  const [brief, markdown, before, after, check] = await Promise.all([loadBrief(card), folder.text('learn.md'), folder.files('before'), folder.files('after'), folder.text('check.js')])
  const { title: _title, minutes: _minutes, order: _order, ...rest } = brief
  const { intro, steps } = parseTeaching(markdown)
  return { ...card, ...rest, intro, steps, markdown, before, after, check }
})
