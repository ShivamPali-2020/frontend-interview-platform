import type { Question } from '@/kinds/chapters'
import { folderOf } from '@/lib/content'
import { cardOf, cards, type Card } from '@/lib/registry'

/** A question, and the chapter or the design that explains it. */
export type Asked = { card: Card; question: Question }

const files = import.meta.glob<string>('/src/tracks/*/questions.md', { query: '?raw', import: 'default' })

/** Reads the advanced questions of a track: `## Question`, `[[chapter]]`, sometimes code, then `### Answer`. */
export const parseQuestions = (markdown: string) =>
  markdown.split(/^## /m).slice(1).map((section): Asked => {
    const [front = '', a = ''] = section.split('\n### Answer\n')
    const [, q = '', chapter, more = ''] = /^(.+)\n+\[\[(.+)\]\]\n([^]*)$/.exec(front.trimEnd() + '\n') ?? []
    return { card: cardOf(chapter)!, question: { level: 'Advanced', q, a: a.trim(), more: more.trim() } }
  })

/** The questions of all exercises that have some, and the advanced ones of all tracks. */
export async function loadQuestions() {
  const own = cards.filter((card) => card.questionCount).map(async (card) => (await folderOf(card).brief<{ questions: Question[] }>()).questions.map((question): Asked => ({ card, question })))
  const advanced = Object.values(files).map(async (load) => parseQuestions(await load()))
  return (await Promise.all([...own, ...advanced])).flat()
}

let all: ReturnType<typeof loadQuestions> | undefined
/** All questions. They load once, when somebody needs them. */
export const allQuestions = () => (all ??= loadQuestions())
