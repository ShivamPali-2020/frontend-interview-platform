import type { Answers, Condition, Question } from './types'

export const titleOf = (question: Question) => question.text.trim() || 'Untitled question'
export const optionsOf = (question: Question) => [...new Set(question.options.split(',').map((o) => o.trim()).filter(Boolean))]

/** The choice questions that the question at `index` may depend on. */
export const choicesAbove = (questions: Question[], index: number) => questions.slice(0, index).filter((q) => q.type === 'choice')

/** The condition of a question, if it still makes sense. */
export function activeCondition(questions: Question[], index: number): Condition | null {
  const condition = questions[index]?.condition
  const source = choicesAbove(questions, index).find((q) => q.id === condition?.questionId)
  if (!condition || !source) return null
  const options = optionsOf(source)
  return options.includes(condition.value) ? condition : { ...condition, value: options[0] ?? '' }
}

/** The usable answer: trimmed, and empty if the chosen option no longer exists. */
export function answerTo(question: Question, answers: Answers) {
  const answer = (answers[question.id] ?? '').trim()
  return question.type === 'choice' && !optionsOf(question).includes(answer) ? '' : answer
}

export function visibleQuestions(questions: Question[], answers: Answers) {
  const visible: Question[] = []
  questions.forEach((question, index) => {
    const condition = activeCondition(questions, index)
    // Sources are always above, so it is already known whether they are visible.
    const source = visible.find((q) => q.id === condition?.questionId)
    if (!condition || (source && answerTo(source, answers) === condition.value)) visible.push(question)
  })
  return visible
}

export function errorOf(question: Question, answers: Answers) {
  const answer = answerTo(question, answers)
  if (!answer) return question.required ? 'This question is required' : ''
  return question.type === 'number' && !Number.isFinite(Number(answer)) ? 'Enter a number' : ''
}
