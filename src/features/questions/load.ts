import type { Question } from '@/kinds/chapters'
import { folderOf } from '@/lib/content'
import { questionsOf } from '@/lib/output'
import { cardOf, cards, tracks, type Card } from '@/lib/registry'

/** A question, and what helps with it: the chapter or the design that explains it, a problem that needs it, or an official page. `group` is its idea. */
export type Asked = { card: Card; question: Question; group?: string }

/** The question, sometimes its level, a link, and sometimes code. */
const FRONT = /^(.+)\n+(?:(Core|Senior|Advanced) )?(?:\[\[(.+?)\]\]|\[(.+?)\]\((.+?)\))\n([^]*)$/

/** Reads `questions.md`: `# Idea`, `## Question`, `[[exercise]]` or a link, sometimes code, then `### Answer`. Without a level, it is advanced. */
export const parseQuestions = (markdown: string, track: string) =>
  markdown.split(/^# /m).slice(1).flatMap((part) => {
    const [head = '', ...sections] = part.split(/^## /m)
    return sections.map((section): Asked => {
      const [front = '', a = ''] = section.split('\n### Answer\n')
      const [, q, level = 'Advanced', slug, title = '', path = '', more = ''] = FRONT.exec(front.trimEnd() + '\n') ?? []
      if (!q || !a) throw new Error(`questions.md does not make sense at “${section.split('\n')[0]}”`)
      const card = slug ? cardOf(slug)! : { track, kind: 'docs', slug: path, path, title, order: 0 }
      return { card, group: head.split('\n')[0]!.trim(), question: { level: level as Question['level'], q, a: a.trim(), more: more.trim() } }
    })
  })

/** The questions of all exercises that have some, and those in the `questions.md` of all tracks. */
export async function loadQuestions() {
  const own = cards.filter((card) => card.questionCount).map(async (card) => (await folderOf(card).brief<{ questions: Question[] }>()).questions.map((question): Asked => ({ card, question })))
  const more = Object.keys(tracks).map(async (track) => parseQuestions((await questionsOf(track)?.()) ?? '', track))
  return (await Promise.all([...own, ...more])).flat()
}

let all: ReturnType<typeof loadQuestions> | undefined
/** All questions. They load once, when somebody needs them. */
export const allQuestions = () => (all ??= loadQuestions())
