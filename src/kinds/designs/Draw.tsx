import { lazy, Suspense, useEffect, useState } from 'react'
import { Tick } from '@/design/board'
import { Folder } from '@/design/Folder'
import { Rich } from '@/design/Text'
import type { Drawn } from '@/features/interview/board'
import type { Drawing } from '@/features/interview/Whiteboard'
import { getDraft, saveDraft } from '@/lib/db'
import { answers, boardKey, strokesOf } from './board'
import type { Design } from './load'

const Whiteboard = lazy(() => import('@/features/interview/Whiteboard'))

/** An empty whiteboard, and questions that lead through the design. Then you watch how somebody else draws it. */
export function Draw({ design, onDone }: { design: Design; onDone: () => void }) {
  const { slug, plan } = design
  const { task, checklist } = design.drawing!
  const [board, setBoard] = useState<Drawn[]>()
  const [shown, setShown] = useState<'Your board' | 'A strong board'>('Your board')
  const [strong, setStrong] = useState<Drawing>()
  // Your words can be other ones than those that the checklist looks for.
  const [byHand, setByHand] = useState<string[]>([])

  useEffect(() => {
    void getDraft(boardKey(slug)).then((draft) => setBoard(draft ? JSON.parse(draft.code) : []))
  }, [slug])
  if (!board) return null

  const words = board.flatMap((e) => (e.type === 'text' && !e.isDeleted ? e.originalText : [])).join('\n')
  const isAnswered = ({ ask, words: pattern }: (typeof checklist)[number]) => byHand.includes(ask) || answers(pattern, words)
  const count = checklist.filter(isAnswered).length

  function compare() {
    setStrong({ text: strokesOf(plan) })
    setShown('A strong board')
  }

  return (
    <div data-full className="workspace lg:grid-cols-[minmax(0,1fr)_24rem]">
      <Folder label="Boards" tabs={['Your board', 'A strong board']} value={shown} onChange={(tab) => (tab === 'Your board' ? setShown(tab) : compare())} className="max-lg:h-[75vh]">
        <Suspense fallback={<p className="p-5 text-sm text-muted">Opening the whiteboard…</p>}>
          {shown === 'Your board'
            ? <Whiteboard key="yours" elements={board} name="" looking={false} speaking={false} onChange={(next) => { setBoard(next); void saveDraft(boardKey(slug), JSON.stringify(next)) }} />
            : <Whiteboard key="strong" elements={[]} name="A colleague" drawing={strong} looking={false} speaking={false} onChange={() => {}} />}
        </Suspense>
      </Folder>
      <aside className="sheet min-h-0 overflow-auto overscroll-contain px-5 py-5">
        <h1 className="title text-2xl leading-tight">Draw it from memory</h1>
        <p className="mt-2"><Rich text={task} /></p>
        <p className="hand mt-5 text-xl text-accent" aria-live="polite">{count === checklist.length ? 'Your board answers all of them.' : `Your board answers ${count} of ${checklist.length} questions.`}</p>
        <ul className="mt-2 divide-y-[1.5px] divide-line border-y-[1.5px] border-line text-sm">
          {checklist.map((item) => {
            const answered = isAnswered(item)
            return (
              <li key={item.ask}>
                <label className="grid cursor-pointer grid-cols-[1.75rem_minmax(0,1fr)] py-2.5">
                  <input type="checkbox" className="sr-only peer" checked={answered} disabled={answers(item.words, words)} onChange={(e) => setByHand(e.target.checked ? [...byHand, item.ask] : byHand.filter((ask) => ask !== item.ask))} />
                  <span aria-hidden className="mt-0.5 grid size-5 place-items-center rounded-md border-[1.5px] border-edge peer-focus-visible:outline-3 peer-focus-visible:outline-accent">{answered && <Tick className="size-6 text-pass" />}</span>
                  <span><span className="font-semibold"><Rich text={item.ask} /></span>{answered && <span className="rise mt-1 block text-muted"><Rich text={item.why} /></span>}</span>
                </label>
              </li>
            )
          })}
        </ul>
        <p className="mt-3 text-sm text-muted">The questions tick themselves when the words are on your board. Did you use other words? Then tick them yourself.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <button className="btn" onClick={compare}>{shown === 'Your board' ? 'Show me a strong board' : 'Draw it again'}</button>
          <button className="btn-primary" disabled={!strong && count < checklist.length} onClick={onDone}>I compared them. Go on</button>
        </div>
      </aside>
    </div>
  )
}
