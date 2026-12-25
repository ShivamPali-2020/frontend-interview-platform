import { useLiveQuery } from 'dexie-react-hooks'
import { AnimatePresence, motion } from 'motion/react'
import { lazy, Suspense, use, useState, type CSSProperties } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Blocks } from '@/design/Blocks'
import { Note } from '@/design/board'
import { Rich } from '@/design/Text'
import { getAnswers, type Answer } from '@/lib/db'
import { tracks } from '@/lib/registry'
import { parseAnswer, type Example } from '@/lib/teaching'
import { loadQuestions, type Asked } from './load'
import { Level, Verdict, YourAnswer } from './Question'

// The editor package is large, and most questions have no code.
const Lab = lazy(() => import('@/lab/Lab').then((m) => ({ default: m.Lab })))

/** All questions. They load when you open this page. */
let all: ReturnType<typeof loadQuestions> | undefined

/** A long course is filtered by its parts, everything else by its topic. */
const partOf = ({ card }: Asked) => tracks[card.track]!.parts?.[card.part! - 1]?.title ?? tracks[card.track]!.title

/** One question at a time: missed ones first, then new ones, then the ones you know. The filters are in the address. */
export default function Questions() {
  const questions = use((all ??= loadQuestions()))
  const answers = useLiveQuery(getAnswers)
  const [params, setParams] = useSearchParams()
  if (!answers) return null

  const [level, part] = [params.get('level'), params.get('part')]
  const pool = questions.filter((asked) => (!level || asked.question.level === level) && (!part || partOf(asked) === part))
  const known = pool.filter(({ question }) => answers.find((a) => a.question === question.q)?.known).length

  const filter = (name: 'level' | 'part', every: string, values: string[]) => (
    <div role="group" aria-label={every} className="flex flex-wrap gap-2 text-sm">
      {[null, ...values].map((value) => {
        const on = params.get(name) === value
        const choose = () => {
          const next = new URLSearchParams(params)
          if (value) next.set(name, value)
          else next.delete(name)
          setParams(next, { replace: true })
        }
        return <button key={value} aria-pressed={on} onClick={choose} className={`rounded-full border-[1.5px] border-edge px-3.5 py-1 font-semibold transition-colors ${on ? 'bg-ink text-canvas' : 'bg-panel hover:bg-note hover:text-pen'}`}>{value ?? every}</button>
      })}
    </div>
  )

  return (
    <div className="mx-auto max-w-6xl px-5 pt-8 pb-20">
      <h1 className="title text-5xl sm:text-6xl">Answer before you look</h1>
      <p className="hand mt-3 text-2xl text-accent">{known} of {pool.length} answered well. Missed ones come back first.</p>
      <div className="mt-6 mb-10 space-y-3">
        {filter('level', 'All levels', ['Core', 'Senior', 'Advanced'])}
        {filter('part', 'All topics', [...new Set(questions.map(partOf))])}
      </div>
      {pool.length > 0 ? <Drill key={params.toString()} pool={pool} answers={answers} /> : (
        <Note tilt={-1} className="max-w-sm">
          <p className="title text-2xl">No question fits both filters.</p>
          <button className="btn mt-5 self-start" onClick={() => setParams({}, { replace: true })}>Show all questions</button>
        </Note>
      )}
    </div>
  )
}

/** A pile of notes. The question is on the front of a note, and a strong answer is on its back. */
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

  // The hidden side does not count for the height of the note.
  const side = 'note min-h-72 p-7! [backface-visibility:hidden] [grid-area:1/1] inert:absolute! inert:inset-x-0 inert:top-0 sm:p-9!'
  return (
    <div data-note={tracks[card.track]!.colour} className="grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-7 lg:grid-cols-2 lg:grid-rows-[auto_1fr]">
      <div className="relative grid grid-cols-[minmax(0,1fr)] [perspective:1600px] *:[grid-area:1/1]">
        {[2, -1.5].map((tilt) => <div key={tilt} aria-hidden className="note brightness-95" style={{ '--tilt': `${tilt}deg` } as CSSProperties} />)}
        <AnimatePresence initial={false}>
          <motion.div key={question.q} className="z-1 grid grid-cols-[minmax(0,1fr)]" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, x: -340, y: -90, rotate: -16, zIndex: 2 }} transition={{ duration: 0.35, ease: 'easeOut' }}>
            <motion.div className="grid grid-cols-[minmax(0,1fr)] [transform-style:preserve-3d]" initial={false} animate={{ rotateY: turned ? 180 : 0 }} transition={{ type: 'spring', stiffness: 120, damping: 17 }}>
              <article className={side} inert={turned}>
                <Level question={question} saved={saved(question.q)} />
                <h2 className="title my-auto py-4 text-2xl leading-tight sm:text-3xl"><Rich text={question.q} /></h2>
                <button className="btn-primary self-start" onClick={() => setTurned(true)}>Turn it over</button>
              </article>
              <article className={`${side} [transform:rotateY(180deg)]`} inert={!turned}>
                <p className="text-sm font-semibold text-muted"><Rich text={question.q} /></p>
                <h2 className="hand mt-3 mb-2 text-3xl text-accent">A strong answer</h2>
                <div className="mb-auto text-[1.05rem] leading-relaxed"><Blocks items={parseAnswer(question.a)} /></div>
                <Verdict question={question} onRated={() => go(1)} />
              </article>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>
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
