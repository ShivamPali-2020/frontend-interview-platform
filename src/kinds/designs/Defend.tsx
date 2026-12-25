import { Link } from 'react-router'
import { Note, Stamp } from '@/design/board'
import { Footer, Title } from '@/design/Lesson'
import { QuestionCard } from '@/features/questions/Question'
import type { Answer } from '@/lib/db'
import { cardsOf } from '@/lib/registry'
import type { Design } from './load'

type DefendProps = { design: Design; answers: Answer[]; /** All stops are done. */ finished: boolean; marked: boolean; onMark: (marked: boolean) => void }

/** The questions that follow the drawing, and the way to a real call about it. */
export function Defend({ design, answers, finished, marked, onMark }: DefendProps) {
  const designs = cardsOf(design.kind, design.track)
  const next = designs[designs.findIndex((card) => card.slug === design.slug) + 1]
  return (
    <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-start gap-x-10 gap-y-8 px-5 pt-4 pb-16 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <section>
        <Title>Now defend it</Title>
        <p className="mt-3 mb-7 max-w-prose text-muted">These come after the drawing. Answer out loud, as on a call, and only then compare.</p>
        <div className="space-y-4">{design.questions.map((q) => <QuestionCard key={q.q} question={q} saved={answers.find((a) => a.question === q.q)} />)}</div>
        <div className="mt-8">
          <Footer>
            <button className={marked ? 'btn' : 'btn-primary'} onClick={() => onMark(!marked)}>{marked ? 'Finished. Mark as unfinished' : 'I can defend it'}</button>
            {next && <Link to={next.path} className={marked ? 'btn-primary' : 'btn'}>Next: {next.title}</Link>}
          </Footer>
        </div>
      </section>
      <aside className="space-y-8 lg:sticky lg:top-(--header) lg:mt-2">
        <Note colour="green" tilt={1.2}>
          <p className="hand text-2xl leading-none">The real thing</p>
          <p className="mt-2">An interviewer calls you about exactly this problem. They ask, look at your whiteboard, and change a requirement in the middle.</p>
          <div className="mt-4 flex flex-col items-start gap-2">
            <Link className="btn-primary" to={`/interview?design=${design.slug}`}>Start with an empty board</Link>
            <Link className="btn" to={`/interview?design=${design.slug}&board=mine`}>Defend the board you drew</Link>
          </div>
        </Note>
        {finished && <Stamp className="relative mx-auto text-accent" scraps={false}>Defended</Stamp>}
      </aside>
    </div>
  )
}
