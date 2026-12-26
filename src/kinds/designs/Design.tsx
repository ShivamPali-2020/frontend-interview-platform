import { useLiveQuery } from 'dexie-react-hooks'
import { motion } from 'motion/react'
import { lazy, Suspense, use, useEffect, useState, type ReactNode } from 'react'
import { useNavigationType, useSearchParams } from 'react-router'
import { CURSORS, Pointer, Tick } from '@/design/board'
import { getAnswers, getAttempts, getLessons, getRevisions, saveLesson, type Answer } from '@/lib/db'
import { solving, type Saved } from '@/lib/progress'
import type { Card } from '@/lib/registry'
import { visited, type Stop } from '.'
import { Defend } from './Defend'
import { Draw } from './Draw'
import { Learn } from './Learn'
import { loadDesign, loadSimulator } from './load'
import { Simulator } from './Simulator'
import { Solved } from './Solved'

const Build = lazy(() => import('@/kinds/apps/Build'))

export default function Design({ card }: { card: Card }) {
  const saved = useLiveQuery(async () => {
    const [lessons, attempts, revisions, answers] = await Promise.all([getLessons(), getAttempts(card.slug), getRevisions(), getAnswers()])
    return { lessons, attempts, revisions, answers, episodes: [] }
  }, [card.slug])
  return saved && <Way card={card} saved={saved} />
}

/** The way through one design. It goes on where you stopped, and the address says where you are. */
function Way({ card, saved }: { card: Card; saved: Saved & { answers: Answer[] } }) {
  const design = use(loadDesign(card))
  const stops = card.stops as Stop[]
  const done = visited(card, saved)
  const lesson = saved.lessons.find((l) => l.slug === card.slug)
  const [first] = useState(() => stops.find((stop) => !done.includes(stop)) ?? stops[0]!)
  const [params, setParams] = useSearchParams()
  const stop = stops.find((name) => name.toLowerCase() === params.get('step')) ?? first
  const save = (changes: Parameters<typeof saveLesson>[1]) => void saveLesson(card.slug, changes)

  const go = (to: Stop) => setParams({ step: to.toLowerCase() }, { replace: true })
  const goOn = () => go(stops[stops.indexOf(stop) + 1]!)
  const back = useNavigationType() === 'POP'
  // In Chrome, `scrollTo` returns a promise, and an effect must not.
  useEffect(() => { if (!back) scrollTo(0, 0) }, [stop])

  if (params.get('step') === 'solution' && stops.includes('Build')) return <Solved card={card} design={design} known={solving(card, saved).open} />

  const pages: Record<Stop, ReactNode> = {
    Learn: <Learn design={design} onDone={() => { save({ learned: true }); goOn() }} />,
    Simulate: <Simulate card={card} reached={lesson?.goals ?? []} onReach={(goals, all) => save({ goals, ...(all && { simulated: true }) })} />,
    Build: <Build card={card} />,
    Draw: <Draw design={design} onDone={() => { save({ drawn: true }); goOn() }} />,
    Interview: <Defend design={design} answers={saved.answers} finished={done.length === stops.length} marked={!!lesson?.doneAt} onMark={(marked) => save({ doneAt: marked ? Date.now() : undefined })} />,
  }

  return (
    // On a wide screen, the pages below fill what is left of the window.
    <div data-full className="lg:[--header:9.5rem]">
      <nav aria-label="Steps" className="relative z-20 mx-auto flex h-17 max-w-4xl items-start px-3 pt-1.5 sm:px-5">
        <ol className="relative flex w-full justify-between">
          <li aria-hidden className="absolute inset-x-8 top-4.5 border-t-2 border-dashed border-edge/50" />
          {stops.map((name, i) => (
            <li key={name} className="relative">
              <button aria-current={name === stop ? 'step' : undefined} onClick={() => go(name)} className="group flex w-16 flex-col items-center text-sm font-semibold text-muted hover:text-ink aria-[current=step]:text-ink">
                <span className="relative grid size-9 place-items-center rounded-full border-[1.5px] border-edge bg-panel transition-colors group-hover:bg-note group-hover:text-pen group-aria-[current=step]:bg-note group-aria-[current=step]:text-pen">
                  {done.includes(name) ? <Tick className="size-7 text-pass group-aria-[current=step]:text-[#075c3f]" /> : <span className="hand text-2xl leading-none">{i + 1}</span>}
                </span>
                <span className="mt-0.5 leading-tight">{name}</span>
                {name === stop && <motion.span layoutId="you" className="absolute top-6 left-11 z-1 max-lg:hidden" transition={{ type: 'spring', stiffness: 140, damping: 19 }}><Pointer name="You" colour={CURSORS.You} /></motion.span>}
              </button>
            </li>
          ))}
        </ol>
      </nav>
      <Suspense fallback={<p className="hand px-8 py-10 text-2xl text-accent">One moment…</p>}>
        <motion.div key={stop} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{pages[stop]}</motion.div>
      </Suspense>
    </div>
  )
}

function Simulate({ card, ...more }: { card: Card } & Pick<Parameters<typeof Simulator>[0], 'reached' | 'onReach'>) {
  return <Simulator {...use(loadSimulator(card))} {...more} />
}
