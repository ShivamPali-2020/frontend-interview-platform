import { useRef, useState } from 'react'
import { Preview } from './Preview'
import { QuestionEditor } from './QuestionEditor'
import type { Question, QuestionType } from './types'

export default function App() {
  const [questions, setQuestions] = useState<Question[]>([])
  const nextId = useRef(1)

  function add(type: QuestionType) {
    const id = `q${nextId.current++}`
    setQuestions([...questions, { id, type, text: '', required: false, options: '', condition: null }])
  }

  const update = (id: string, change: Partial<Question>) => setQuestions(questions.map((q) => (q.id === id ? { ...q, ...change } : q)))

  function move(from: number, to: number) {
    const next = [...questions]
    next.splice(to, 0, ...next.splice(from, 1))
    setQuestions(next)
  }

  return (
    <main className="grid gap-8 p-6 md:grid-cols-2">
      <section aria-label="Builder" className="space-y-4">
        <h1 className="text-xl font-semibold">Builder</h1>
        {questions.map((question, index) => (
          <QuestionEditor
            key={question.id}
            questions={questions}
            index={index}
            onChange={(change) => update(question.id, change)}
            onMove={(to) => move(index, to)}
            onRemove={() => setQuestions(questions.filter((q) => q.id !== question.id))}
          />
        ))}
        <div className="flex gap-2">
          {(['text', 'number', 'choice'] as const).map((type) => (
            <button key={type} className="rounded bg-gray-900 px-3 py-1.5 text-white" onClick={() => add(type)}>Add {type}</button>
          ))}
        </div>
      </section>
      <Preview questions={questions} />
    </main>
  )
}
