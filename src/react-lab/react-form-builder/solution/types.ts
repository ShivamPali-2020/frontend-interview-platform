export type QuestionType = 'text' | 'number' | 'choice'

export type Condition = { questionId: string; value: string }

export type Question = {
  id: string
  type: QuestionType
  text: string
  required: boolean
  options: string // as typed, separated by commas
  condition: Condition | null
}

/** Answers by question id, as typed. */
export type Answers = Record<string, string>
