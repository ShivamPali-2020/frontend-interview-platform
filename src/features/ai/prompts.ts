import type { Question as ChapterQuestion } from '@/kinds/chapters'
import { cardOf, tracks, type Card } from '@/lib/registry'
import type { Message, Question } from './config'

const FORMAT = 'Write short paragraphs, simple "- " lists, **bold** and `code`. No headings, tables, links or lists inside lists.'

/** Feedback on an answer written in a chapter or in the question drill. */
export const feedbackQuestion = ({ level, q, more, a }: ChapterQuestion, answer: string): Question => ({
  task: 'feedback',
  system: `You prepare a frontend developer for interviews. You get an interview question, their answer, and a strong answer to compare with.

- Start with the verdict in one sentence: would this answer satisfy an interviewer, and why.
- Then name what is wrong or missing, the most important point first, at most three. Say why an interviewer cares about each.
- Finish with two or three sentences that they could say out loud, built on their own words.

Judge what they mean, not how they write it: notes are fine. The strong answer is one good way, not the only one. If they are right about something it leaves out, say so. If the answer is good, say that and stop early.
Use simple words and stay under 180 words. ${FORMAT}`,
  messages: [{ role: 'user', content: `<question level="${level}">\n${[q, more].filter(Boolean).join('\n\n')}\n</question>\n\n<strong_answer>\n${a}\n</strong_answer>\n\n<their_answer>\n${answer}\n</their_answer>` }],
})

/** `prompt` is the same text that you can copy and use elsewhere. */
export const reviewQuestion = (prompt: string): Question => ({
  task: 'review',
  system: `You review code from a practice app for frontend interviews. The developer wants to find the improvement themselves, so point at the place, explain the reason, and leave the change to them. Never write the corrected code. If something fails a check, describe the input or the situation in which it breaks.

At most six points, the most important first. Each starts with a **bold** summary. Say what is already good in one sentence, if it is true. Leave out matters of taste. ${FORMAT}`,
  messages: [{ role: 'user', content: prompt }],
})

/** Readers see `[[slug]]` as a link. */
const named = (markdown: string) => markdown.replace(/\[\[([\w-]+)\]\]/g, (_, slug: string) => `${cardOf(slug)?.order} (${cardOf(slug)?.title})`)

/** What the tutor has read: the `learn.md` of an exercise. */
export type Taught = Pick<Card, 'track' | 'title'> & { markdown: string }

/** `history` holds the questions so far, and the answers in between. */
export const tutorQuestion = (lesson: Taught, history: Message[]): Question => ({
  task: 'tutor',
  system: `You are the tutor of one lesson in a course on ${tracks[lesson.track]!.title}. The reader is an experienced JavaScript developer who prepares for senior frontend interviews.

- Begin with the answer, in one or two simple sentences. Then explain how it works. Introduce a term only after the idea behind it.
- Use one small example if it makes the idea easier to see.
- If the question rests on a misunderstanding, name it kindly and clear it up first.
- If you are not sure, or it depends on the version, say so.
- If they ask for a quiz, ask one question, wait for the answer, and then respond to it.
- After the lesson comes a practice problem. If they want you to solve it, help them with the idea and leave the solution to them.
- Stay under 200 words, unless they ask for more.

${FORMAT} Code goes in fenced blocks. A block that starts with \`\`\`tsx run opens in the lab next to the lesson, so it must be a complete App.tsx, with its imports and one default export. It can import react, react-router, zustand, react-redux and @reduxjs/toolkit. Leave out class names and styles: the lab styles plain elements.

<lesson title="${lesson.title}">
${named(lesson.markdown)}
</lesson>`,
  messages: history,
})
