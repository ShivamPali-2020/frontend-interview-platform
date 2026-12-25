import { useId, useState, type SubmitEvent } from 'react'
import { answerTo, errorOf, optionsOf, titleOf, visibleQuestions } from './questions'
import type { Answers, Question } from './types'

export function Preview({ questions }: { questions: Question[] }) {
  const [answers, setAnswers] = useState<Answers>({})
  const [showErrors, setShowErrors] = useState(false)
  const [submitted, setSubmitted] = useState<{ id: string; line: string }[] | null>(null)
  const visible = visibleQuestions(questions, answers)

  function submit(event: SubmitEvent) {
    event.preventDefault()
    const valid = visible.every((question) => !errorOf(question, answers))
    setShowErrors(!valid)
    setSubmitted(
      valid
        ? visible.filter((q) => answerTo(q, answers)).map((q) => ({ id: q.id, line: `${titleOf(q)}: ${answerTo(q, answers)}` }))
        : null,
    )
  }

  return (
    <div className="space-y-8">
      <section aria-label="Preview">
        <h2 className="mb-4 text-xl font-semibold">Preview</h2>
        <form onSubmit={submit} noValidate className="space-y-4">
          {visible.map((question) => (
            <Field
              key={question.id}
              question={question}
              value={answers[question.id] ?? ''}
              error={showErrors ? errorOf(question, answers) : ''}
              onChange={(value) => setAnswers({ ...answers, [question.id]: value })}
            />
          ))}
          <button className="rounded bg-blue-700 px-3 py-1.5 text-white">Submit</button>
        </form>
      </section>
      {submitted && (
        <section aria-label="Answers">
          <h2 className="mb-2 text-xl font-semibold">Answers</h2>
          <ul>{submitted.map(({ id, line }) => <li key={id}>{line}</li>)}</ul>
        </section>
      )}
    </div>
  )
}

type FieldProps = { question: Question; value: string; error: string; onChange: (value: string) => void }

function Field({ question, value, error, onChange }: FieldProps) {
  const id = useId()
  const props = {
    id,
    'aria-required': question.required,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? `${id}-error` : undefined,
    className: 'w-full rounded border border-gray-400 px-2 py-1',
  }
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">{titleOf(question)}</label>
      {question.type === 'choice' ? (
        <select {...props} value={optionsOf(question).includes(value) ? value : ''} onChange={(event) => onChange(event.target.value)}>
          <option value="">Choose…</option>
          {optionsOf(question).map((option) => <option key={option}>{option}</option>)}
        </select>
      ) : (
        <input {...props} inputMode={question.type === 'number' ? 'decimal' : undefined} value={value} onChange={(event) => onChange(event.target.value)} />
      )}
      {error && <p id={`${id}-error`} className="text-sm text-red-700">{error}</p>}
    </div>
  )
}
