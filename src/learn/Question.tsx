import { motion } from 'motion/react'
import { useState } from 'react'
import type { Question } from '.'
import { Ask } from '../ai/Claude'
import { feedbackQuestion } from '../ai/prompts'
import { Rich } from '../Case'
import { saveAnswer, type Answer } from '../db'

/** Answer first, then compare or ask for feedback. The written answer, the feedback and your verdict are saved. */
export function QuestionCard({ question, saved, onRated }: { question: Question; saved?: Answer; onRated?: () => void }) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState(saved?.text ?? '')
  const rate = (known: boolean) => void saveAnswer(question.q, { known }).then(onRated)

  return (
    <article className="rounded-2xl border border-line bg-panel p-5">
      <p className="mb-2 flex justify-between text-sm">
        <span className={question.level === 'Senior' ? 'text-accent' : 'text-muted'}>{question.level === 'Senior' ? 'Senior question' : 'Core question'}</span>
        {saved?.known !== undefined && <span className={saved.known ? 'text-pass' : 'text-fail'}>{saved.known ? 'You knew this' : 'To revisit'}</span>}
      </p>
      <h3 className="font-display text-lg leading-snug font-semibold text-balance"><Rich text={question.q} /></h3>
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
      {open && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-3">
          <h4 className="mb-1 text-sm text-muted">A strong answer</h4>
          <p className="leading-relaxed"><Rich text={question.a} /></p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button className="btn" onClick={() => rate(true)}>I covered this</button>
            <button className="btn" onClick={() => rate(false)}>I missed something</button>
          </div>
        </motion.div>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {!open && <button className="btn" onClick={() => setOpen(true)}>Compare with a strong answer</button>}
        <Ask
          label="Get feedback from Claude"
          disabled={!text.trim()}
          question={() => feedbackQuestion(question, text)}
          saved={saved?.feedback}
          onDone={(feedback) => void saveAnswer(question.q, { feedback })}
        />
      </div>
    </article>
  )
}
