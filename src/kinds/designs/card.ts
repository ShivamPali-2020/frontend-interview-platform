import type { DesignBrief, Stop } from '.'

export function card({ order, roles, setting, difficulty, concepts, build, questions }: DesignBrief, text: (file: string) => string) {
  const lesson = text('learn.md')
  // Reading at 180 words a minute, ten minutes with the simulator, the app, a quarter of an hour at the board, two minutes for each question.
  const minutes = lesson.split(/\s+/).length / 180 + 10 + (build?.minutes ?? 0) + 15 + 2 * questions.length
  return {
    title: lesson.slice(2, lesson.indexOf('\n')),
    order,
    roles,
    setting,
    difficulty,
    minutes: 5 * Math.round(minutes / 5),
    concepts,
    questionCount: questions.length,
    stops: ['Learn', 'Simulate', ...(build ? ['Build'] : []), 'Draw', 'Interview'] as Stop[],
  }
}
