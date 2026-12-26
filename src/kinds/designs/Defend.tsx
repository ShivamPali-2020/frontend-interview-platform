import { Link } from 'react-router'
import { Note, Stamp } from '@/design/board'
import { Footer, Title } from '@/design/Lesson'
import { GoOn } from '@/features/path/GoOn'
import { QuestionCard } from '@/features/questions/Question'
import type { Answer } from '@/lib/db'
import type { Design } from './load'

type DefendProps = { design: Design; answers: Answer[]; /** All stops are done. */ finished: boolean; marked: boolean; onMark: (marked: boolean) => void }

/** The questions that follow the drawing, and the way to a real call about it. */
export function Defend({ design, answers, finished, marked, onMark }: DefendProps) {
  return (
    <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-start gap-x-10 gap-y-8 px-5 pt-4 pb-16 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <section>
        <Title>{design.call ? 'Now defend it' : 'Now explain it'}</Title>
        <p className="mt-3 mb-7 max-w-prose text-muted">{design.call && 'These come after the drawing. '}Answer out loud, as on a call, and only then compare.</p>
        <div className="space-y-4">{design.questions.map((q) => <QuestionCard key={q.q} question={q} saved={answers.find((a) => a.question === q.q)} />)}</div>
        <div className="mt-8">
          <Footer>
            <button className={marked ? 'btn' : 'btn-primary'} onClick={() => onMark(!marked)}>{marked ? 'Finished. Mark as unfinished' : design.call ? 'I can defend it' : 'I can explain it'}</button>
            <GoOn slug={design.slug} className={marked ? 'btn-primary' : 'btn'} />
          </Footer>
        </div>
      </section>
      <aside className="space-y-8 lg:sticky lg:top-(--header) lg:mt-2">
        <Note colour="green" tilt={1.2}>
          <p className="hand text-2xl leading-none">The real thing</p>
          <p className="mt-2">{design.call ? 'An interviewer calls you about exactly this problem. They ask, look at your whiteboard, and change a requirement in the middle.' : 'In an interview, nobody asks for this idea alone. Somebody wants a whole system from you, and then it decides.'}</p>
          <div className="mt-4 flex flex-col items-start gap-2">
            <Link className="btn-primary" to={design.call ? `/interview?design=${design.slug}` : '/interview?round=System+design'}>{design.call ? 'Start with an empty board' : 'Start a system design call'}</Link>
            {design.call && <Link className="btn" to={`/interview?design=${design.slug}&board=mine`}>Defend the board you drew</Link>}
          </div>
        </Note>
        {finished && <Stamp className="relative mx-auto text-accent" scraps={false}>{design.call ? 'Defended' : 'Explained'}</Stamp>}
      </aside>
    </div>
  )
}
