import { useLiveQuery } from 'dexie-react-hooks'
import { AnimatePresence, motion } from 'motion/react'
import { use, useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { Rich } from '@/design/Text'
import { loadBrief } from '@/kinds/chapters/load'
import { getAnswers, type Answer } from '@/lib/db'
import { cards, tracks } from '@/lib/registry'
import { Level, Verdict, YourAnswer } from './Question'

/** The questions of all chapters. They load when you open this page. */
const load = async () => (await Promise.all(cards.filter((card) => card.questionCount).map(async (card) => (await loadBrief(card)).questions.map((question) => ({ card, question }))))).flat()
let all: ReturnType<typeof load> | undefined
type Asked = Awaited<ReturnType<typeof load>>

/** One question at a time: missed ones first, then new ones, then the ones you know. */
export default function Questions() {
  const questions = use((all ??= load()))
  const answers = useLiveQuery(getAnswers)
  const [part, setPart] = useState('')
  const [senior, setSenior] = useState(false)
  if (!answers) return null

  const parts = Object.values(tracks).flatMap((track) => track.parts?.map((p) => p.title) ?? [])
  const partOf = ({ card }: Asked[number]) => tracks[card.track]!.parts?.[card.part! - 1]?.title
  const pool = questions.filter((asked) => (!part || partOf(asked) === part) && (!senior || asked.question.level === 'Senior'))
  const known = pool.filter(({ question }) => answers.find((a) => a.question === question.q)?.known).length
  const pill = 'rounded-full border-[1.5px] border-edge px-3.5 py-1 font-semibold transition-colors'

  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="title text-5xl sm:text-6xl">Answer before you look</h1>
      <p className="hand mt-3 text-2xl text-accent">{known} of {pool.length} answered well. Missed ones come back first.</p>
      <div className="mt-6 mb-8 flex flex-wrap gap-2 text-sm">
        {['', ...parts].map((title) => (
          <button key={title} aria-pressed={title === part} onClick={() => setPart(title)} className={`${pill} ${title === part ? 'bg-ink text-canvas' : 'bg-panel hover:bg-note hover:text-pen'}`}>{title || 'All parts'}</button>
        ))}
        <button aria-pressed={senior} onClick={() => setSenior(!senior)} className={`${pill} ${senior ? 'bg-note text-pen' : 'bg-panel hover:bg-note hover:text-pen'}`}>Senior only</button>
      </div>
      <Drill key={`${part}${senior}`} pool={pool} answers={answers} />
    </div>
  )
}

/** A pile of notes. The question is on the front of a note, and a strong answer is on its back. */
function Drill({ pool, answers }: { pool: Asked; answers: Answer[] }) {
  const saved = (q: string) => answers.find((a) => a.question === q)
  // Sorted once, so that the list does not move while you answer.
  const [queue] = useState(() => {
    const rank = (q: string) => (saved(q)?.known === undefined ? 1 : saved(q)!.known ? 2 : 0)
    return pool.toSorted((a, b) => rank(a.question.q) - rank(b.question.q))
  })
  const [at, setAt] = useState(0)
  const [turned, setTurned] = useState(false)
  const { card, question } = queue[at]!

  function go(step: number) {
    setTurned(false)
    setAt((at + step + queue.length) % queue.length)
  }

  const side = 'note min-h-72 p-7! [backface-visibility:hidden] [grid-area:1/1] sm:p-9!'
  return (
    <div data-note={tracks[card.track]!.colour}>
      <div className="relative grid [perspective:1600px] *:[grid-area:1/1]">
        {[3, -2].map((tilt) => <div key={tilt} aria-hidden className="note brightness-95" style={{ '--tilt': `${tilt}deg` } as CSSProperties} />)}
        <AnimatePresence initial={false}>
          <motion.div key={question.q} className="z-1 grid" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, x: -340, y: -90, rotate: -16, zIndex: 2 }} transition={{ duration: 0.35, ease: 'easeOut' }}>
            <motion.div className="grid [transform-style:preserve-3d]" initial={false} animate={{ rotateY: turned ? 180 : 0 }} transition={{ type: 'spring', stiffness: 120, damping: 17 }}>
              <article className={side} inert={turned}>
                <Level question={question} saved={saved(question.q)} />
                <h2 className="title my-auto py-4 text-2xl leading-tight sm:text-4xl"><Rich text={question.q} /></h2>
                <button className="btn-primary self-start" onClick={() => setTurned(true)}>Turn it over</button>
              </article>
              <article className={`${side} [transform:rotateY(180deg)]`} inert={!turned}>
                <h2 className="hand text-3xl text-accent">A strong answer</h2>
                <p className="mt-2 mb-auto text-lg leading-relaxed"><Rich text={question.a} /></p>
                <Verdict question={question} onRated={() => go(1)} />
              </article>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-3 text-sm">
        <Link to={card.path} className="mr-auto font-semibold text-muted underline hover:text-ink">Chapter {card.order}: {card.title}</Link>
        <span className="text-muted">{at + 1} of {queue.length}</span>
        <button className="btn" onClick={() => go(-1)}>Back</button>
        <button className="btn" onClick={() => go(1)}>Skip</button>
      </div>
      <YourAnswer key={question.q} question={question} saved={saved(question.q)} />
    </div>
  )
}
