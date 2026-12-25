import type { ChapterBrief } from '.'

export function card({ order, part, title: practiceTitle, minutes, concepts, docs, questions }: ChapterBrief, text: (file: string) => string) {
  const lesson = text('learn.md')
  const [title = '', ...intro] = lesson.split(/^## /m)[0]!.trim().split('\n')
  return {
    title: title.replace(/^# /, ''),
    order,
    part,
    practiceTitle,
    intro: intro.join(' ').trim(),
    // The brief gives the time for the practice. Reading the lesson comes on top, at 180 words a minute.
    minutes: minutes + Math.round(lesson.split(/\s+/).length / 180),
    concepts,
    docs,
    questionCount: questions.length,
  }
}
