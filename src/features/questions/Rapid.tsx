import { useLiveQuery } from 'dexie-react-hooks'
import { use, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Blocks } from '@/design/Blocks'
import { Cross, Note, Stamp, Tick } from '@/design/board'
import { Pills } from '@/design/Pills'
import { Rich } from '@/design/Text'
import { getAnswers, type Answer } from '@/lib/db'
import { tracks } from '@/lib/registry'
import { isFor, stackOf, useRoles } from '@/lib/roles'
import { parseAnswer } from '@/lib/teaching'
import { Drill } from './Drill'
import { allQuestions, type Asked } from './load'
import { Pile } from './Pile'
import { Verdict } from './Question'
import { EACH, quick, ROUND, roundOf } from './round'
import { partOf, useFilters } from './useFilters'

const VIEWS = { one: 'One by one', round: 'On the clock', list: 'The list' }
const views = Object.keys(VIEWS) as (keyof typeof VIEWS)[]
const COUNTS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
const Source = ({ card }: Asked) => <Link to={card.path} className="font-semibold underline hover:text-accent">{card.part && `Chapter ${card.order}: `}{card.title}</Link>

/** The interview questions of one topic, or of all topics that your roles need. The view and the filters are in the address. */
export default function Rapid({ track }: { track?: string }) {
  const answers = useLiveQuery(getAnswers)
  const roles = useRoles() ?? []
  const topics = track ? [track] : stackOf(roles)
  const { pool, filters, params, change, reset, chosen } = useFilters(use(allQuestions()).filter(({ card }) => topics.includes(card.track) && isFor(card, roles)))
  const [round, setRound] = useState<Asked[]>()
  if (!answers || !roles.length) return null
  if (round) return <Round key={round[0]!.question.q} asked={round} answers={answers} onAgain={() => setRound(roundOf(pool, answers))} onEnd={() => setRound(undefined)} />

  const usual = track ? 'round' : 'one'
  const view = views.find((name) => name === params.get('view')) ?? usual
  const known = pool.filter(({ question }) => answers.find((a) => a.question === question.q)?.known).length
  const size = Math.min(ROUND, quick(pool).length)
  return (
    <div>
      <Pills label="How to practise" options={views} value={view} onChange={(to) => change({ view: to === usual ? null : to })} show={(option) => VIEWS[option]} className="w-fit max-w-full overflow-x-auto rounded-full border-[1.5px] border-edge bg-panel p-1 [scrollbar-width:none]" />
      <div className="mt-6 mb-10 space-y-3">{filters}</div>
      {!pool.length && (
        <Note tilt={-1} className="max-w-sm">
          <p className="title text-2xl">No question fits both filters.</p>
          <button className="btn mt-5 self-start" onClick={reset}>Show all questions</button>
        </Note>
      )}
      {pool.length > 0 && view === 'one' && (
        <>
          <p className="hand -mt-3 mb-7 text-2xl text-accent">{known} of {pool.length} answered well. Missed ones come back first.</p>
          <Drill key={chosen} pool={pool} answers={answers} />
        </>
      )}
      {pool.length > 0 && view === 'list' && <List key={chosen} pool={pool} answers={answers} mixed={!track} />}
      {pool.length > 0 && view === 'round' && (
        <Note tilt={-0.8} className="max-w-2xl p-8! sm:p-10!">
          {size > 0 ? (
            <>
              <h2 className="title text-4xl first-letter:uppercase sm:text-5xl">{COUNTS[size]} question{size > 1 && 's'}.<br />{clock(size * EACH)} on the clock.</h2>
              <p className="mt-5 max-w-prose text-lg">Say your answer out loud, then turn the note over. The clock stops while you read. Be honest with yourself: what you missed comes back in one of the next rounds.</p>
              <p className="hand mt-4 text-2xl text-accent">{known} of {pool.length} answered well so far</p>
              <button className="btn-primary mt-6 self-start px-6 py-3 text-base" onClick={() => setRound(roundOf(pool, answers))}>Start the clock</button>
            </>
          ) : <p className="title text-2xl">No quick question fits these filters. The list has the ones with code.</p>}
        </Note>
      )}
    </div>
  )
}

type RoundProps = { asked: Asked[]; answers: Answer[]; onAgain: () => void; onEnd: () => void }

function Round({ asked, answers, onAgain, onEnd }: RoundProps) {
  const [left, setLeft] = useState(asked.length * EACH * 1000)
  const [verdicts, setVerdicts] = useState<boolean[]>([])
  const [turned, setTurned] = useState(false)
  const place = useRef<HTMLDivElement>(null)
  const top = useRef<HTMLDivElement>(null)
  const at = verdicts.length
  const over = left <= 0 || at === asked.length
  const seconds = Math.ceil(left / 1000)

  // Nothing but the round is on the screen, also on a phone.
  useEffect(() => { top.current!.scrollIntoView() }, [])

  // The clock only runs while you think.
  useEffect(() => {
    if (turned || over) return
    let last = performance.now()
    const timer = setInterval(() => {
      const now = performance.now()
      const passed = now - last
      last = now
      setLeft((ms) => Math.max(0, ms - passed))
    }, 200)
    return () => clearInterval(timer)
  }, [turned, over])

  // The button that comes next has the focus, so that a round needs only the keyboard. A note that flies away comes before the new one.
  useEffect(() => {
    if (over) return
    const sides = place.current!.querySelectorAll('article:not([inert])')
    sides[sides.length - 1]!.querySelector('button')!.focus({ preventScroll: true })
  }, [turned, at, over])

  if (over) return <Result asked={asked} verdicts={verdicts} seconds={seconds} onAgain={onAgain} onEnd={onEnd} />

  const now = asked[at]!
  function rated(known: boolean) {
    setTurned(false)
    setVerdicts([...verdicts, known])
  }
  return (
    <div ref={top} className="mx-auto min-h-[calc(100dvh-var(--header)-1rem)] max-w-2xl">
      <div className="mb-6 flex items-center gap-5">
        <p role="timer" aria-label={`${seconds} seconds left`} className={`title text-5xl tabular-nums transition-colors ${turned ? 'text-faint' : seconds <= EACH ? 'text-fail' : ''}`}>{clock(seconds)}</p>
        <ol aria-label={`Question ${at + 1} of ${asked.length}`} className="flex flex-1 flex-wrap justify-end gap-1.5">
          {asked.map(({ question }, i) => (
            <li key={question.q} className={`grid size-7 place-items-center rounded-full border-[1.5px] ${i === at ? 'border-you bg-note text-pen' : 'border-edge/50'}`}>
              {i < at ? <Mark known={verdicts[i]} /> : <span className="hand text-lg leading-none">{i + 1}</span>}
            </li>
          ))}
        </ol>
      </div>
      <div ref={place}><Pile asked={now} saved={answers.find((a) => a.question === now.question.q)} turned={turned} onTurn={() => setTurned(true)} onRated={rated} /></div>
      <div className="mt-8 flex items-center justify-between gap-4 text-sm text-muted">
        <p>{turned ? 'The clock waits for you.' : 'Out loud, as if somebody sat across the table.'}</p>
        <button className="btn" onClick={onEnd}>Stop the round</button>
      </div>
    </div>
  )
}

const Mark = ({ known, className = 'size-5' }: { known?: boolean; className?: string }) =>
  known === undefined ? <span role="img" aria-label="Not answered yet" className={`rounded-full border-2 border-dashed border-faint ${className}`} />
    : <span role="img" aria-label={known ? 'You knew this' : 'You missed something'} className={known ? 'text-pass' : 'text-fail'}>{known ? <Tick className={className} /> : <Cross className={className} />}</span>

function Result({ asked, verdicts, seconds, onAgain, onEnd }: { asked: Asked[]; verdicts: boolean[]; seconds: number; onAgain: () => void; onEnd: () => void }) {
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => title.current?.focus(), [])
  const known = verdicts.filter(Boolean).length
  const missed = asked.filter((_, i) => verdicts[i] === false)
  const open = asked.length - verdicts.length
  return (
    <div className="relative grid max-w-4xl gap-8 md:grid-cols-[17rem_minmax(0,1fr)]">
      <Note tilt={-2} className="self-start">
        <h2 ref={title} tabIndex={-1} className="hand text-2xl outline-none">{open > 0 ? 'Time is up' : `Done, with ${clock(seconds)} left`}</h2>
        <p className="title mt-3 text-7xl leading-none">{known}<span className="text-3xl"> of {asked.length}</span></p>
        <p className="mt-3 text-sm text-muted">answered well{open > 0 && `, and ${open} not reached`}</p>
        <button className="btn-primary mt-6" onClick={onAgain}>Another round</button>
        <button className="btn mt-2" onClick={onEnd}>Back to the start</button>
      </Note>
      {missed.length > 0 ? (
        <section className="sheet rise p-6">
          <h3 className="title text-2xl">Read these again</h3>
          <ul className="mt-3 divide-y-[1.5px] divide-line">
            {missed.map((question) => <li key={question.question.q} className="py-3.5"><p className="font-semibold"><Rich text={question.question.q} /></p><p className="mt-1 text-sm text-muted"><Source {...question} /></p></li>)}
          </ul>
        </section>
      ) : known === asked.length ? <div className="self-center text-pass"><Stamp>All of them</Stamp></div> : <p className="hand self-center text-3xl text-accent">Nothing missed. Next time, a little faster.</p>}
    </div>
  )
}

/** All questions below each other. The answers open one by one. */
function List({ pool, answers, mixed }: { pool: Asked[]; answers: Answer[]; /** From several topics. */ mixed: boolean }) {
  // A course comes in its parts, and everything else by the exercise that explains it.
  const groups = Map.groupBy(pool, (asked) => (mixed || tracks[asked.card.track]!.parts ? partOf(asked) : asked.card.title))
  const verdictOf = new Map(answers.map((answer) => [answer.question, answer.known]))
  return (
    <div className="max-w-4xl space-y-12">
      {[...groups].map(([title, group]) => (
        <section key={title}>
          <header className="mb-4 flex flex-wrap items-baseline gap-x-4">
            <h2 className="title text-2xl">{title}</h2>
            <p className="hand text-xl text-muted">{group.filter(({ question }) => verdictOf.get(question.q)).length} of {group.length}</p>
          </header>
          <ul className="sheet divide-y-[1.5px] divide-line overflow-hidden">
            {group.map((asked) => <li key={asked.question.q}><Line {...asked} known={verdictOf.get(asked.question.q)} /></li>)}
          </ul>
        </section>
      ))}
    </div>
  )
}

function Line({ known, ...asked }: Asked & { known?: boolean }) {
  const [open, setOpen] = useState(false)
  const { question } = asked
  return (
    <details className="group" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary className="flex cursor-pointer items-start gap-3.5 px-4 py-3.5 hover:bg-raised sm:px-5">
        <Mark known={known} className="mt-0.5 block size-5 shrink-0" />
        <span className="min-w-0 flex-1 leading-snug font-semibold"><Rich text={question.q} /></span>
        <span className="shrink-0 text-sm text-muted max-sm:hidden">{question.level}</span>
        <span aria-hidden className="hand -my-1 shrink-0 text-3xl leading-none text-accent transition-transform duration-300 group-open:rotate-45">+</span>
      </summary>
      {open && (
        <div className="px-4 pt-1 pb-6 sm:pr-5 sm:pl-13.5">
          {question.more && <Blocks items={parseAnswer(question.more)} />}
          <h3 className="hand mb-1 text-2xl text-accent">A strong answer</h3>
          <div className="max-w-prose leading-relaxed"><Blocks items={parseAnswer(question.a)} /></div>
          <Verdict question={question} />
          <p className="mt-4 text-sm text-muted">More in <Source {...asked} /></p>
        </div>
      )}
    </details>
  )
}
