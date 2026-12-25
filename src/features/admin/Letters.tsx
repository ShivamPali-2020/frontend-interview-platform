import { useEffect, useState, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import { tiltOf } from '@/design/board'
import { Pills } from '@/design/Pills'
import { refresh } from '@/lib/account'
import { api, type Letter } from '@/lib/api'
import type { Colour } from '@/lib/registry'

const KINDS: Record<Letter['kind'], { name: string; colour: Colour }> = { mistake: { name: 'A mistake', colour: 'pink' }, idea: { name: 'An idea', colour: 'yellow' }, thanks: { name: 'A thank-you', colour: 'green' } }
const PILES = { waiting: 'Waiting', done: 'Done', wall: 'On the wall' }
type Pile = keyof typeof PILES
const isIn = (pile: Pile, { done, pinned }: Letter) => (pile === 'wall' ? pinned : pile === 'done' ? done : !done)

/** What visitors wrote. An answer goes to the browser that sent the message, also without an account. */
export function Letters() {
  const [letters, setLetters] = useState<Letter[]>()
  const [pile, setPile] = useState<Pile>('waiting')
  const [problem, setProblem] = useState('')
  const load = () => api<Letter[]>('GET', '/desk/messages').then(setLetters).catch((error: Error) => setProblem(error.message))
  useEffect(() => void load(), [])
  async function change(id: string, changes?: { answer?: string; done?: boolean; pinned?: boolean }) {
    setProblem('')
    await api(changes ? 'PUT' : 'DELETE', `/desk/messages/${id}`, changes).catch((error: Error) => setProblem(error.message))
    await Promise.all([load(), refresh()])
  }
  if (!letters) return problem && <p role="alert" className="text-fail">{problem}</p>
  const shown = letters.filter((letter) => isIn(pile, letter))
  return (
    <>
      <Pills label="Which messages" options={Object.keys(PILES) as Pile[]} value={pile} onChange={setPile} show={(pile) => `${PILES[pile]} (${letters.filter((letter) => isIn(pile, letter)).length})`} />
      {problem && <p role="alert" className="mt-3 text-fail">{problem}</p>}
      {shown.length ? (
        <ul className="mt-7 grid items-start gap-7 md:grid-cols-2">{shown.map((letter, i) => <li key={letter.id}><Envelope letter={letter} index={i} onChange={(changes) => void change(letter.id, changes)} /></li>)}</ul>
      ) : <p className="hand mt-10 text-2xl text-muted">{{ waiting: 'Nobody is waiting. Go and train.', done: 'What you have answered will be here.', wall: 'A thank-you that you hang up shows on the page “Support”.' }[pile]}</p>}
    </>
  )
}

function Envelope({ letter: { id, kind, text, name, page, at, answer, done, wall, pinned }, index, onChange }: { letter: Letter; index: number; onChange: (changes?: { answer?: string; done?: boolean; pinned?: boolean }) => void }) {
  function reply(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    onChange({ answer: String(new FormData(event.currentTarget).get('answer')), done: true })
  }
  return (
    <article data-note={KINDS[kind].colour} className="note stick" style={{ '--tilt': `${tiltOf(id) / 3}deg`, '--i': index } as React.CSSProperties}>
      <p className="flex items-baseline justify-between gap-4"><span className="hand text-2xl leading-none text-accent">{KINDS[kind].name}</span><time className="text-sm text-muted">{new Date(at).toLocaleString('en', { dateStyle: 'medium', timeStyle: 'short' })}</time></p>
      <p className="mt-3 leading-relaxed break-words whitespace-pre-wrap">{text}</p>
      <p className="mt-2 text-sm text-muted">{name ?? 'Without a name'}{page && <>, on <Link to={page} className="font-semibold underline hover:text-accent">{page}</Link></>}</p>
      <form key={answer} onSubmit={reply} className="mt-4 border-t-[1.5px] border-line pt-4">
        <textarea name="answer" aria-label="Your answer" defaultValue={answer ?? ''} maxLength={2000} rows={2} placeholder="Your answer" className="field field-sizing-content w-full bg-white" />
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <button className="btn-primary">{answer ? 'Change the answer' : 'Answer'}</button>
          <button type="button" className="btn" onClick={() => onChange({ done: !done })}>{done ? 'Not done yet' : 'Done'}</button>
          {wall === 1 && <button type="button" className="btn" onClick={() => onChange({ pinned: !pinned })}>{pinned ? 'Take it off the wall' : 'Hang it on the wall'}</button>}
          <button type="button" className="ml-auto text-sm underline hover:text-fail" onClick={() => confirm('Throw this message away? The writer will not get an answer any more.') && onChange()}>Throw away</button>
        </div>
      </form>
    </article>
  )
}
