import { activeCondition, choicesAbove, optionsOf, titleOf } from './questions'
import type { Question } from './types'

type QuestionEditorProps = {
  questions: Question[]
  index: number
  onChange: (change: Partial<Question>) => void
  onMove: (to: number) => void
  onRemove: () => void
}

const input = 'w-full rounded border border-gray-400 px-2 py-1'
const button = 'rounded border border-gray-400 px-2 py-1 text-sm disabled:opacity-40'

export function QuestionEditor({ questions, index, onChange, onMove, onRemove }: QuestionEditorProps) {
  const question = questions[index]!
  const sources = choicesAbove(questions, index)
  const condition = activeCondition(questions, index)
  const source = sources.find((q) => q.id === condition?.questionId)

  function dependOn(questionId: string) {
    const next = sources.find((q) => q.id === questionId)
    onChange({ condition: next ? { questionId, value: optionsOf(next)[0] ?? '' } : null })
  }

  return (
    <div role="group" aria-label={`Question ${index + 1}`} className="space-y-2 rounded-lg border border-gray-300 p-4">
      <label className="block text-sm">
        Question
        <input className={input} value={question.text} onChange={(event) => onChange({ text: event.target.value })} />
      </label>
      {question.type === 'choice' && (
        <label className="block text-sm">
          Options
          <input className={input} placeholder="Soup, Salad" value={question.options} onChange={(event) => onChange({ options: event.target.value })} />
        </label>
      )}
      <label className="flex gap-2 text-sm">
        <input type="checkbox" checked={question.required} onChange={(event) => onChange({ required: event.target.checked })} />
        Required
      </label>
      {sources.length > 0 && (
        <label className="block text-sm">
          Show only if
          <select className={input} value={condition?.questionId ?? ''} onChange={(event) => dependOn(event.target.value)}>
            <option value="">Always</option>
            {sources.map((q) => <option key={q.id} value={q.id}>{titleOf(q)}</option>)}
          </select>
        </label>
      )}
      {condition && source && (
        <label className="block text-sm">
          Is
          <select className={input} value={condition.value} onChange={(event) => onChange({ condition: { ...condition, value: event.target.value } })}>
            {optionsOf(source).map((option) => <option key={option}>{option}</option>)}
          </select>
        </label>
      )}
      <div className="flex gap-2">
        <button className={button} disabled={index === 0} onClick={() => onMove(index - 1)}>Move up</button>
        <button className={button} disabled={index === questions.length - 1} onClick={() => onMove(index + 1)}>Move down</button>
        <button className={button} onClick={onRemove}>Remove</button>
      </div>
    </div>
  )
}
