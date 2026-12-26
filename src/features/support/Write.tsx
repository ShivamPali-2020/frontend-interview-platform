import { useEffect, useState, type SubmitEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Pills } from '@/design/Pills'
import { isFresh, useLetters } from '@/features/news/letters'
import { useAccount } from '@/lib/account'
import { api, type Letter } from '@/lib/api'
import { saveLetter } from '@/lib/db'
import { cards } from '@/lib/registry'
import { platesOf } from './support'

type Kind = Letter['kind']
const KINDS: Record<Kind, { name: string; ask: string; placeholder: string }> = {
  mistake: { name: 'A mistake', ask: 'What is wrong?', placeholder: 'What did you do, what happened, and what should have happened?' },
  idea: { name: 'An idea', ask: 'What is missing?', placeholder: 'A question that you got in an interview, something you would like to practise …' },
  thanks: { name: 'A thank-you', ask: 'What went well?', placeholder: 'What did it help you with?' },
}

/** A message to the team, also without an account. The answer comes back here, because this browser keeps the number of the message. */
export function Write() {
  const { person } = useAccount()
  const [params, setParams] = useSearchParams()
  const [about, what] = [params.get('about') ?? '', params.get('what')]
  const wanted = params.get('kind') ?? (about ? 'mistake' : 'idea')
  const kind = (wanted in KINDS ? wanted : 'idea') as Kind
  const [sent, setSent] = useState(false)
  const [problem, setProblem] = useState('')
  const title = cards.find((card) => card.path === about)?.title ?? about

  async function send(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    setProblem('')
    try {
      const { id } = await api<{ id: string }>('POST', '/messages', { kind, text: data.get('text'), name: data.get('name'), page: about || undefined, wall: data.has('wall') })
      await saveLetter(id, false)
      form.reset()
      setSent(true)
    } catch (error) {
      setProblem((error as Error).message)
    }
  }

  return (
    <section id="write" className="mt-16 grid grid-cols-1 gap-x-10 gap-y-10 lg:grid-cols-2">
      <form onSubmit={send} onChange={() => setSent(false)} className="sheet grid content-start gap-4 p-5 sm:p-7">
        <h2 className="title text-3xl">Write to us</h2>
        <Pills label="What is it?" options={Object.keys(KINDS) as Kind[]} value={kind} show={(kind) => KINDS[kind].name} onChange={(kind) => setParams((all) => { all.set('kind', kind); return all }, { replace: true, preventScrollReset: true })} className="-ml-1 flex-wrap" />
        {about && <p className="text-sm">About <Link to={about.startsWith('/') ? about : '/'} className="font-semibold underline hover:text-accent">{title}</Link></p>}
        <label className="grid gap-1 text-sm font-semibold">{KINDS[kind].ask}<textarea key={kind} name="text" required maxLength={2000} rows={5} defaultValue={what ? `“${what}”\n` : ''} placeholder={KINDS[kind].placeholder} className="field field-sizing-content min-h-32 text-base font-normal" /></label>
        <label className="grid gap-1 text-sm font-semibold">Your name, if you like<input key={person?.name} name="name" maxLength={60} defaultValue={person?.name} autoComplete="given-name" className="field text-base font-normal" /></label>
        {kind === 'thanks' && <label className="flex items-start gap-2.5 text-sm"><input type="checkbox" name="wall" className="mt-0.5 size-4.5 shrink-0 accent-accent" />It may hang on this page, with this name.</label>}
        <div className="flex flex-wrap items-center gap-4">
          <button className="btn-primary px-6 py-2.5 text-base">Send it</button>
          <p role="status" className={problem ? 'text-fail' : 'font-semibold text-pass'}>{problem || (sent && 'It is on our desk. Thank you!')}</p>
        </div>
      </form>
      <Answers />
    </section>
  )
}

/** What you wrote before, with the answers. Seeing one here means that you have read it. */
function Answers() {
  const letters = useLetters(true)
  const fresh = letters.filter(isFresh).map(({ id }) => id).join()
  // The note at the entrance goes away, but what you see here stays.
  useEffect(() => {
    if (fresh) void Promise.all(fresh.split(',').map((id) => saveLetter(id, true)))
  }, [fresh])
  return (
    <div id="letters" className="scroll-mt-32">
      <h3 className="hand text-2xl leading-none text-accent">{letters.length ? 'What you wrote' : 'Will I get an answer?'}</h3>
      {letters.length ? (
        <ul className="mt-4 space-y-5">
          {letters.map(({ id, text, things, at, answer }) => (
            <li key={id}>
              <p className="w-fit max-w-[85%] rounded-[4px_16px_16px_16px] bg-raised px-4 py-2.5 break-words whitespace-pre-wrap">{things && <b className="block">{platesOf(things).map(({ name }) => name).join(' + ')}</b>}{text}</p>
              {answer ? <p data-note="green" className="mt-2 ml-auto w-fit max-w-[85%] rounded-[16px_16px_4px_16px] bg-note px-4 py-2.5 break-words whitespace-pre-wrap text-pen">{answer}</p> : <p className="mt-1 text-sm text-muted">{new Date(at).toLocaleDateString(undefined, { dateStyle: 'medium' })}, no answer yet</p>}
            </li>
          ))}
        </ul>
      ) : <p className="mt-3 max-w-prose text-muted">Yes, here on this page, also without an account. A note at the top of the site tells you when it is there. Your browser remembers the message, so use the same one.</p>}
    </div>
  )
}
