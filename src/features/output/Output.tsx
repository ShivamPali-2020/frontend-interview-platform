import { useLiveQuery } from 'dexie-react-hooks'
import { lazy, Suspense, use, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Blocks } from '@/design/Blocks'
import { Cross, Stamp, Tick } from '@/design/board'
import { useCalm } from '@/design/look'
import { Rich } from '@/design/Text'
import { Wrong } from '@/features/support/SupportNote'
import { getAnswers, saveAnswer } from '@/lib/db'
import { parseAnswer } from '@/lib/teaching'
import { Console } from './Console'
import { loadOutput, type Puzzle } from './load'
import { pageOf } from './page'
import { Pictures } from './Pictures'

// The editor package is large. The questions can wait for its colours.
const CodeBlock = lazy(() => import('@/lab/Editor').then((m) => ({ default: m.CodeBlock })))
const Lab = lazy(() => import('@/lab/Lab').then((m) => ({ default: m.Lab })))

type Verdicts = Map<string, boolean | undefined>

/** Say what a piece of code does, then it really runs. */
export default function Output({ track }: { track: string }) {
  const puzzles = use(loadOutput(track))
  const answers = useLiveQuery(getAnswers)
  return answers && <Questions puzzles={puzzles} verdicts={new Map(answers.map(({ question, known }) => [question, known]))} />
}

/** All questions as small circles, and one of them open. Its number is in the address. */
function Questions({ puzzles, verdicts }: { puzzles: Puzzle[]; verdicts: Verdicts }) {
  const [params, setParams] = useSearchParams()
  // Chosen once, so that nothing jumps when you answer: what you missed, then what is new.
  const [first] = useState(() => Math.max(0, [false, undefined].map((known) => puzzles.findIndex(({ q }) => verdicts.get(q) === known)).find((i) => i >= 0) ?? 0))
  const [round, setRound] = useState(0)
  const top = useRef<HTMLElement>(null)
  const at = puzzles[Number(params.get('q')) - 1] ? Number(params.get('q')) - 1 : first
  const puzzle = puzzles[at]!
  const known = puzzles.filter(({ q }) => verdicts.get(q)).length

  function open(to: number, again = false) {
    setRound(again ? round + 1 : 0)
    setParams({ q: String(to + 1) }, { replace: true })
    top.current!.scrollIntoView()
  }
  /** The next one that you have not called right. */
  function next() {
    const rest = [...puzzles.keys()].map((i) => (at + 1 + i) % puzzles.length)
    open(rest.find((i) => i !== at && !verdicts.get(puzzles[i]!.q)) ?? rest[0]!)
  }

  return (
    <div>
      <p className="hand text-2xl text-accent">{known} of {puzzles.length} called right</p>
      <nav aria-label="Questions" className="mt-4 flex flex-wrap gap-x-7 gap-y-5">
        {[...Map.groupBy(puzzles.keys(), (i) => puzzles[i]!.group)].map(([group, own]) => (
          <div key={group}>
            <h2 className="mb-1.5 text-sm font-bold">{group}</h2>
            <ol className="flex flex-wrap gap-1.5 lg:gap-1">
              {own.map((i) => {
                const verdict = verdicts.get(puzzles[i]!.q)
                return (
                  <li key={i}>
                    <button onClick={() => open(i)} aria-current={i === at ? 'true' : undefined} aria-label={`Question ${i + 1}${verdict === undefined ? '' : verdict ? ', called right' : ', missed'}`} className={`grid size-8 place-items-center rounded-full lg:size-7 border-[1.5px] border-edge transition-colors hover:bg-raised aria-[current]:bg-note aria-[current]:text-pen ${i === at ? 'outline-2 outline-offset-2 outline-you' : ''}`}>
                      {verdict === undefined || i === at ? <span className="hand text-xl leading-none">{i + 1}</span> : verdict ? <Tick className="size-5 text-pass" /> : <Cross className="size-5 text-fail" />}
                    </button>
                  </li>
                )
              })}
            </ol>
          </div>
        ))}
      </nav>
      <section ref={top} aria-label="The question" className="mt-8 scroll-mt-(--header)">
        <Question key={`${at} ${round}`} puzzle={puzzle} onNext={next} onAgain={() => open(at, true)} counts={!round} />
      </section>
    </div>
  )
}

function Question({ puzzle, counts, onNext, onAgain }: { puzzle: Puzzle; /** Somebody who has just read the answer cannot be right any more. */ counts: boolean; onNext: () => void; onAgain: () => void }) {
  const [right, setRight] = useState<boolean>()
  const [own, setOwn] = useState(false)
  const verdict = useRef<HTMLHeadingElement>(null)
  const code = useRef<HTMLDivElement>(null)
  const calm = useCalm()
  const { q, ask, more, why, files } = puzzle
  const draws = 'looks' in puzzle
  const ended = right !== undefined

  useEffect(() => { verdict.current?.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }) }, [ended, calm])
  // On a phone, the lab opens far above its button.
  useEffect(() => { if (own) code.current!.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }) }, [own, calm])

  function end(right: boolean) {
    setRight(right)
    if (counts) void saveAnswer(q, { known: right })
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-x-10 gap-y-8 lg:grid-cols-2">
      <div ref={code} className="min-w-0 scroll-mt-(--header) lg:sticky lg:top-(--header)">
        <p className="hand text-2xl leading-tight text-accent">{draws ? 'What does the browser draw?' : 'What does the console say?'}</p>
        <h2 className="title mt-1 mb-5 text-3xl leading-tight"><Rich text={ended ? q : (ask ?? q)} /></h2>
        <Suspense fallback={<p className="hand text-2xl text-accent">One moment…</p>}>
          {own ? <div className="flex flex-col lg:h-[calc(100dvh-14rem)] lg:min-h-[34rem]"><Lab files={draws ? pageOf(files) : files} /></div> : (
            <div className="sheet divide-y-[1.5px] divide-line overflow-hidden">
              {Object.entries(files).map(([file, code]) => <CodeBlock key={file} code={code} language={/\.(css|html)$/.exec(file)?.[1]} />)}
            </div>
          )}
        </Suspense>
      </div>
      <div className="min-w-0">
        {draws ? <Pictures puzzle={puzzle} onEnd={end} /> : <Console puzzle={puzzle} onEnd={end} />}
        {ended && (
          <div role="status" className="rise mt-9">
            <h3 ref={verdict} className="title scroll-mb-16 text-4xl">
              {right ? <><span className="sr-only">You called it</span><Stamp className="relative my-3 ml-2 text-pass">Called it</Stamp></> : 'Now you know.'}
            </h3>
            {draws && <p className="hand mt-3 text-2xl text-accent">{puzzle.right}</p>}
            <div className="mt-5 leading-relaxed"><Blocks items={parseAnswer(why)} /></div>
            <p className="mt-5 text-sm text-muted">Read more: <Link to={more.to} {...(more.to.startsWith('https:') && { target: '_blank', rel: 'noreferrer' })} className="font-semibold underline underline-offset-3 hover:text-ink">{more.title}</Link></p>
            <Wrong what={q} />
            <div className="mt-6 flex flex-wrap gap-2.5">
              <button className="btn-primary px-6 py-3 text-base" onClick={onNext}>Next question</button>
              <button className="btn px-5" onClick={onAgain}>Try again</button>
              <button className="btn px-5" onClick={() => setOwn(!own)}>{own ? 'Back to the question' : 'Change the code'}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
