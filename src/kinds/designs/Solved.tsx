import { AnimatePresence, motion } from 'motion/react'
import { Suspense, use, useEffect, useRef, useState, ViewTransition, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Diagram } from '@/design/Diagram'
import { Folder } from '@/design/Folder'
import { Footer, Title } from '@/design/Lesson'
import { Scene } from '@/design/Scene'
import { List, Rich, Section } from '@/design/Text'
import { loadApp, loadSolution, type App } from '@/kinds/apps/load'
import { FileEditor } from '@/lab/FileEditor'
import { LivePreview } from '@/lab/LivePreview'
import { useSandbox } from '@/lab/useSandbox'
import type { Files } from '@/lib/content'
import { cardsOf, type Card } from '@/lib/registry'
import type { Design } from './load'

/**
 * The finished board of a design, and the app that works. "Build" and "Draw" ask for exactly this, so it lies below a note,
 * and the code loads only when you lift it. Whoever has solved the app, or gave up, sees no note.
 */
export function Solved({ card, design, known }: { card: Card; design: Design; known: boolean }) {
  const [open, setOpen] = useState(known)
  return (
    <div className="mx-auto max-w-6xl px-5 pt-6 pb-20">
      <Link to={`/${card.track}/examples`} className="text-sm font-semibold text-accent underline decoration-2 underline-offset-3 hover:text-ink">All solved examples</Link>
      <AnimatePresence mode="popLayout" initial={false}>
        {!open && (
          <motion.div key="cover" className="relative z-1 mt-6 grid place-items-center *:col-start-1 *:row-start-1" exit={{ y: -380, rotate: 8, opacity: 0 }} transition={{ duration: 0.6, ease: [0.5, 0, 0.8, 0.5] }}>
            <Outline {...design.plan} />
            <Cover card={card} onLift={() => setOpen(true)} />
          </motion.div>
        )}
      </AnimatePresence>
      {open && (
        <motion.div className="mt-6" initial={known ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.15 }}>
          <Suspense fallback={<p className="hand py-10 text-2xl text-accent">One moment…</p>}><Example card={card} design={design} known={known} /></Suspense>
        </motion.div>
      )}
    </div>
  )
}

/** The boxes of the plan without their names. Something is there, but it does not say what. */
const Outline = ({ boxes, width, height }: Design['plan']) => (
  <svg aria-hidden viewBox={`-30 -30 ${width + 60} ${height + 60}`} className="sheet w-full max-w-4xl max-sm:hidden">
    {boxes.map(({ id, x, y, w = 110 }) => <rect key={id} x={x} y={y} width={w} height={58} rx="13" className="fill-raised stroke-line" strokeWidth="2.5" />)}
  </svg>
)

const Cover = ({ card, onLift }: { card: Card; onLift: () => void }) => (
  <ViewTransition name={`note-${card.slug}`} default="none" share="auto">
    <div className="note stick w-full max-w-md px-7 py-6 [--tilt:-1.2deg]">
      <Scene card={card} className="mx-auto h-28" />
      <h1 className="title mt-3 text-3xl leading-tight">{card.title}</h1>
      <p className="hand mt-1 text-3xl text-fail">This shows the solution</p>
      <p className="mt-2">Below this note are the finished board and the code that works. They give away what you practise in “Build” and “Draw”.</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <button className="btn-primary" onClick={onLift}>Lift the note</button>
        <Link className="btn" to={card.path}>I try it myself first</Link>
      </div>
    </div>
  </ViewTransition>
)

const Big = ({ title, children }: { title: string; children: ReactNode }) => (
  <section>
    <h2 className="title mb-6 text-4xl"><span className="marker">{title}</span></h2>
    {children}
  </section>
)

function Example({ card, design: { setting, plan, drawing }, known }: { card: Card; design: Design; known: boolean }) {
  const app = use(loadApp(card))
  const solution = use(loadSolution(card))
  const title = useRef<HTMLDivElement>(null)
  // The button that had the focus is gone.
  useEffect(() => {
    if (!known) title.current!.focus({ preventScroll: true })
  }, [known])

  const examples = cardsOf(card.kind, card.track).filter(({ stops }) => stops!.includes('Build'))
  const next = examples[examples.findIndex(({ slug }) => slug === card.slug) + 1]
  return (
    <article className="space-y-16 leading-relaxed">
      <header>
        <div ref={title} tabIndex={-1} className="outline-none"><Title>{card.title}</Title></div>
        <p className="hand mt-2 text-2xl text-accent">{known ? 'There is no note on this one, because you know the solution already.' : 'A finished example, from the first box to the last line of code.'}</p>
        <p className="mt-3 max-w-prose text-[1.08rem]">{setting}</p>
      </header>

      <Big title="The finished board">
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className="sheet px-4 py-6 sm:px-7 lg:sticky lg:top-[calc(var(--header)+1rem)]"><Diagram {...plan} /></div>
          <dl className="divide-y-[1.5px] divide-line border-y-[1.5px] border-line">
            {drawing!.checklist.map(({ ask, why }) => (
              <div key={ask} className="py-3">
                <dt className="font-semibold"><Rich text={ask} /></dt>
                <dd className="mt-0.5 text-muted"><Rich text={why} /></dd>
              </div>
            ))}
          </dl>
        </div>
      </Big>

      <Big title="The hard part, built">
        <div className="mb-8 grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-2">
          <div className="space-y-6">
            <Section title={app.title}><p className="max-w-prose"><Rich text={app.problem} /></p></Section>
            <Section title="What it has to do"><List items={app.requirements} /></Section>
          </div>
          <section data-note="pink" className="note [--tilt:0.6deg]">
            <h3 className="hand mb-1 text-3xl">And then came the twist</h3>
            <p className="mb-3"><Rich text={app.twist.story} /></p>
            <List items={app.twist.requirements} />
          </section>
        </div>
        <Playground app={app} solution={solution} />
      </Big>

      <Big title="Why it works">
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-x-12 gap-y-8 lg:grid-cols-2">
          <div className="max-w-prose space-y-3">{app.discovery.map((text) => <p key={text}><Rich text={text} /></p>)}</div>
          <div className="space-y-8">
            <Section title="Trade-offs and alternatives"><List items={app.tradeoffs} /></Section>
            <Section title="In production"><List items={app.production} /></Section>
          </div>
        </div>
      </Big>

      <Footer>
        <p className="hand mr-2 text-2xl text-accent">And now without looking:</p>
        <Link className="btn-primary" to={`${card.path}?step=build`}>Build it</Link>
        <Link className="btn" to={`${card.path}?step=draw`}>Draw it</Link>
        {next && <Link className="btn" to={`${next.path}?step=solution`}>Next example: {next.title}</Link>}
      </Footer>
    </article>
  )
}

/** The solution, to read and to play with. The files that somebody had to write or change come first. */
function Playground({ app: { starter, locked }, solution }: { app: App; solution: Files }) {
  const sandbox = useSandbox()
  const typing = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [reset, setReset] = useState(0)
  const isGiven = (name: string) => solution[name] === starter[name]
  const names = Object.keys(solution).toSorted((a, b) => Number(isGiven(a)) - Number(isGiven(b)))

  useEffect(() => {
    sandbox.render(solution)
    return () => clearTimeout(typing.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reset])

  function change(files: Files) {
    clearTimeout(typing.current)
    typing.current = setTimeout(() => sandbox.render(files), 500)
  }

  return (
    <>
      <p className="mb-4 max-w-prose text-muted">Change something, and see what breaks. Nothing here is saved.</p>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:h-[42rem] lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)] lg:grid-rows-[minmax(0,1fr)]">
        <FileEditor key={reset} initial={Object.fromEntries(names.map((name) => [name, solution[name]!]))} locked={locked} first={names[0]} onChange={change} onRun={() => {}} />
        <Folder label="The app" tabs={['It works']} value="It works" className="max-lg:h-[28rem]" actions={<button className="btn" onClick={() => setReset(reset + 1)}>Reset</button>}>
          <LivePreview sandbox={sandbox} />
        </Folder>
      </div>
    </>
  )
}
