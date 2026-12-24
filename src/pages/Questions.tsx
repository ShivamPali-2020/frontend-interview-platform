import { useLiveQuery } from 'dexie-react-hooks'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Link } from 'react-router'
import { getAnswers, type Answer } from '../db'
import { lessons, parts } from '../learn'
import { QuestionCard } from '../learn/Question'
import { hue } from '../Scene'

const all = lessons.flatMap((lesson) => lesson.questions.map((question) => ({ lesson, question })))

/** One question at a time: missed ones first, then new ones, then the ones you know. */
export function Questions() {
  const answers = useLiveQuery(getAnswers)
  const [part, setPart] = useState(0)
  const [senior, setSenior] = useState(false)
  if (!answers) return null
  const pool = all.filter(({ lesson, question }) => (!part || lesson.part === part) && (!senior || question.level === 'Senior'))
  const known = pool.filter(({ question }) => answers.find((a) => a.question === question.q)?.known).length

  return (
    <div className="mx-auto max-w-3xl px-5 py-12" style={hue(`part-${part || 1}`)}>
      <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">Answer before you look</h1>
      <p className="mt-3 text-muted">{known} of {pool.length} answered well. Missed questions come back first.</p>
      <div className="mt-6 mb-8 flex flex-wrap gap-2 text-sm">
        {['All parts', ...parts.map((p) => p.title)].map((title, i) => (
          <button key={title} aria-pressed={i === part} onClick={() => setPart(i)} className={`rounded-full px-3 py-1.5 ${i === part ? 'bg-accent font-medium text-canvas' : 'bg-raised text-muted hover:text-ink'}`}>{title}</button>
        ))}
        <button aria-pressed={senior} onClick={() => setSenior(!senior)} className={`rounded-full px-3 py-1.5 ${senior ? 'bg-ink font-medium text-canvas' : 'bg-raised text-muted hover:text-ink'}`}>Senior only</button>
      </div>
      <Drill key={`${part}${senior}`} pool={pool} answers={answers} />
    </div>
  )
}

function Drill({ pool, answers }: { pool: typeof all; answers: Answer[] }) {
  const saved = (q: string) => answers.find((a) => a.question === q)
  // Sorted once, so that the list does not move while you answer.
  const [queue] = useState(() => {
    const rank = (q: string) => (saved(q)?.known === undefined ? 1 : saved(q)!.known ? 2 : 0)
    return pool.toSorted((a, b) => rank(a.question.q) - rank(b.question.q))
  })
  const [at, setAt] = useState(0)
  const { lesson, question } = queue[at]!
  const go = (step: number) => setAt((at + step + queue.length) % queue.length)

  return (
    <>
      <AnimatePresence mode="wait">
        <motion.div key={question.q} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.18 }}>
          <QuestionCard question={question} saved={saved(question.q)} onRated={() => go(1)} />
        </motion.div>
      </AnimatePresence>
      <div className="mt-4 flex items-center gap-3 text-sm">
        <Link to={`/learn/${lesson.slug}`} className="mr-auto text-muted underline hover:text-ink">Chapter {lesson.order}: {lesson.topic}</Link>
        <span className="text-faint">{at + 1} of {queue.length}</span>
        <button className="btn" onClick={() => go(-1)}>Back</button>
        <button className="btn" onClick={() => go(1)}>Skip</button>
      </div>
    </>
  )
}
