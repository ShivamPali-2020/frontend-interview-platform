import { useLiveQuery } from 'dexie-react-hooks'
import { lazy, Suspense, use, useState } from 'react'
import { Link } from 'react-router'
import { Blocks } from '@/design/Blocks'
import { Note } from '@/design/board'
import { getAnswers, type Answer } from '@/lib/db'
import { tracks } from '@/lib/registry'
import { parseAnswer, type Example } from '@/lib/teaching'
import { allQuestions, type Asked } from './load'
import { Pile } from './Pile'
import { YourAnswer } from './Question'
import { useFilters } from './useFilters'

// The editor package is large, and most questions have no code.
const Lab = lazy(() => import('@/lab/Lab').then((m) => ({ default: m.Lab })))

/** One question at a time: missed ones first, then new ones, then the ones you know. The filters are in the address. */
export default function Questions() {
  const answers = useLiveQuery(getAnswers)
  const { pool, filters, reset, chosen } = useFilters(use(allQuestions()))
  if (!answers) return null
  const known = pool.filter(({ question }) => answers.find((a) => a.question === question.q)?.known).length

  return (
    <div className="mx-auto max-w-6xl px-5 pt-8 pb-20">
      <h1 className="title text-5xl sm:text-6xl">Answer before you look</h1>
      <p className="hand mt-3 text-2xl text-accent">{known} of {pool.length} answered well. Missed ones come back first.</p>
      <div className="mt-6 mb-10 space-y-3">{filters}</div>
      {pool.length > 0 ? <Drill key={chosen} pool={pool} answers={answers} /> : (
        <Note tilt={-1} className="max-w-sm">
          <p className="title text-2xl">No question fits both filters.</p>
          <button className="btn mt-5 self-start" onClick={reset}>Show all questions</button>
        </Note>
      )}
    </div>
  )
}

/** One question after the other, with room for your answer next to it. */
function Drill({ pool, answers }: { pool: Asked[]; answers: Answer[] }) {
  const saved = (q: string) => answers.find((a) => a.question === q)
  // Sorted once, so that the list does not move while you answer.
  const [queue] = useState(() => {
    const rank = (q: string) => (saved(q)?.known === undefined ? 1 : saved(q)!.known ? 2 : 0)
    return pool.toSorted((a, b) => rank(a.question.q) - rank(b.question.q))
  })
  const [at, setAt] = useState(0)
  const [turned, setTurned] = useState(false)
  const [example, setExample] = useState<Example>()
  const { card, question } = queue[at]!

  function go(step: number) {
    setTurned(false)
    setExample(undefined)
    setAt((at + step + queue.length) % queue.length)
  }

  return (
    <div data-note={tracks[card.track]!.colour} className="grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-7 lg:grid-cols-2 lg:grid-rows-[auto_1fr]">
      <Pile asked={queue[at]!} saved={saved(question.q)} turned={turned} onTurn={() => setTurned(true)} onRated={() => go(1)} />
      <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        {example ? <div id="side" className="flex scroll-mt-(--header) flex-col lg:h-[52rem]"><Suspense><Lab key={example.run} files={{ [example.file]: example.run }} /></Suspense></div>
          : question.more && <Blocks items={parseAnswer(question.more)} onRun={turned ? setExample : undefined} />}
        <YourAnswer key={question.q} question={question} saved={saved(question.q)} />
      </div>
      <div className="flex flex-wrap items-center gap-3 self-start text-sm">
        <Link to={card.path} className="flex-1 basis-48 font-semibold text-muted underline hover:text-ink max-sm:basis-full">{card.part && `Chapter ${card.order}: `}{card.title}</Link>
        <span className="text-muted">{at + 1} of {queue.length}</span>
        <button className="btn" onClick={() => go(-1)}>Back</button>
        <button className="btn" onClick={() => go(1)}>Skip</button>
      </div>
    </div>
  )
}
