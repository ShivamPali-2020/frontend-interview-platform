import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Blocks } from '@/design/Blocks'
import { Rich } from '@/design/Text'
import { feedbackQuestion } from '@/features/ai/prompts'
import { Ask } from '@/features/ai/ui'
import type { Question } from '@/kinds/chapters'
import { saveAnswer, type Answer } from '@/lib/db'
import { parseAnswer } from '@/lib/teaching'
import type { Asked } from './load'

type AnswerProps = { question: Question; saved?: Answer; children?: ReactNode }

/** Where you write your answer. It is saved as you type, and the AI can comment on it. */
export function YourAnswer({ question, saved, children }: AnswerProps) {
  const [text, setText] = useState(saved?.text ?? '')
  return (
    <>
      <textarea
        aria-label="Your answer"
        placeholder="Say it out loud, or write the key points here."
        rows={3}
        className="field mt-4 w-full resize-y"
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          void saveAnswer(question.q, { text: e.target.value })
        }}
      />
      <div className="mt-3 flex flex-wrap gap-2">
        {children}
        <Ask
          label="Get AI feedback"
          disabled={!text.trim()}
          question={() => feedbackQuestion(question, text)}
          saved={saved?.feedback}
          onDone={(feedback) => void saveAnswer(question.q, { feedback })}
        />
      </div>
    </>
  )
}

export const Level = ({ question, saved }: AnswerProps) => (
  <p className="mb-2 flex items-baseline justify-between gap-4 text-sm font-semibold">
    <span className="text-muted">{question.level} question</span>
    {saved?.known !== undefined && <span className={saved.known ? 'text-pass' : 'text-fail'}>{saved.known ? 'You knew this' : 'To revisit'}</span>}
  </p>
)

/** Where one can read about it, or practise it. Official pages open next to this one. */
export const Source = ({ card }: Pick<Asked, 'card'>) => (
  <Link to={card.path} {...(card.kind === 'docs' && { target: '_blank', rel: 'noreferrer' })} className="font-semibold underline hover:text-accent">{card.part && `Chapter ${card.order}: `}{card.title}{card.kind === 'docs' && ', at MDN'}</Link>
)

/** Your own verdict decides when the question comes back. */
export const Verdict = ({ question, onRated }: { question: Question; onRated?: (known: boolean) => void }) => (
  <div className="mt-4 flex flex-wrap gap-2">
    {([['I covered this', true], ['I missed something', false]] as const).map(([label, known]) => (
      <button key={label} className="btn" onClick={() => void saveAnswer(question.q, { known }).then(() => onRated?.(known))}>{label}</button>
    ))}
  </div>
)

/** A question at the end of a chapter: answer first, then compare or ask for feedback. */
export function QuestionCard({ question, saved }: AnswerProps) {
  const [open, setOpen] = useState(false)
  return (
    <article className="sheet p-5">
      <Level question={question} saved={saved} />
      <h3 className="text-lg leading-snug font-bold"><Rich text={question.q} /></h3>
      <YourAnswer question={question} saved={saved}>
        {open ? (
          <div className="rise w-full">
            <h4 className="hand mb-1 text-xl text-accent">A strong answer</h4>
            <Blocks items={parseAnswer(question.a)} />
            <Verdict question={question} />
          </div>
        ) : <button className="btn" onClick={() => setOpen(true)}>Compare with a strong answer</button>}
      </YourAnswer>
    </article>
  )
}
