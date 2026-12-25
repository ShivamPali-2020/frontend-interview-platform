import { useEffect, useState, type SubmitEvent } from 'react'
import { Frame } from '@/design/board'
import { Paper } from '@/features/news/News'
import { refresh, useAccount } from '@/lib/account'
import { api, type Rules } from '@/lib/api'

/** What the whole site says and does. The team writes news, and admins have the switches. */
export function Site() {
  const { staff } = useAccount()
  return <div className={`grid gap-x-8 gap-y-14 ${staff === 'member' ? '' : 'lg:grid-cols-2'}`}><Notice />{staff !== 'member' && <Switches />}</div>
}

function Notice() {
  const { news } = useAccount()
  const [text, setText] = useState(news?.text ?? '')
  const [to, setTo] = useState(news?.to ?? '')
  const [problem, setProblem] = useState('')
  const act = (request: Promise<unknown>) => request.then(refresh).then(() => setProblem('')).catch((error: Error) => setProblem(error.message))
  function hang(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    void act(api('PUT', '/desk/news', { text, to: to.trim(), days: Number(new FormData(event.currentTarget).get('days')) }))
  }
  return (
    <Frame name="A note at the entrance" className="self-start">
      <p className="text-sm text-muted">Everybody sees it below the bar at the top, on every page except in an exercise or a call. Each visitor can take it down for themselves.</p>
      <div className="mt-3 min-h-20">{text.trim() ? <Paper label="New" text={text} to={to.trim().startsWith('/') || to.startsWith('https://') ? to.trim() : undefined} go="Have a look" /> : <p className="hand pt-5 text-center text-xl text-muted">This is where you see it before the others do.</p>}</div>
      <form onSubmit={hang} className="mt-4 grid gap-3">
        <label className="grid gap-1 text-sm font-semibold">What is new?<textarea required maxLength={200} rows={2} className="field font-normal" value={text} onChange={(e) => setText(e.target.value)} placeholder="Ten new React apps are waiting for you." /></label>
        <div className="grid gap-3 sm:grid-cols-[1fr_8rem]">
          <label className="grid gap-1 text-sm font-semibold">Where does it lead? (if anywhere)<input className="field font-normal" value={to} onChange={(e) => setTo(e.target.value)} placeholder="/react or https://…" /></label>
          <label className="grid gap-1 text-sm font-semibold">For how long?<select name="days" className="field font-normal" defaultValue="7">{[1, 3, 7, 14, 30].map((days) => <option key={days} value={days}>{days === 1 ? 'one day' : `${days} days`}</option>)}</select></label>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button className="btn-primary">{news ? 'Change the note' : 'Hang it up'}</button>
          {news && <button type="button" className="btn" onClick={() => void act(api('DELETE', '/desk/news'))}>Take it down for everybody</button>}
          {news && <span className="text-sm text-muted">It hangs there until {new Date(news.until).toLocaleDateString('en', { dateStyle: 'medium' })}.</span>}
        </div>
        {problem && <p role="alert" className="text-sm text-fail">{problem}</p>}
      </form>
    </Frame>
  )
}

const SWITCHES: { key: 'free' | 'messages' | 'accounts'; title: string; on: string; off: string }[] = [
  { key: 'free', title: 'Free AI', on: 'After signing in, everybody has ten short answers a day and one interview.', off: 'Only people with an AI of their own get answers and interviews.' },
  { key: 'messages', title: 'Messages', on: 'Everybody can write to the team.', off: 'The form is closed. What was written stays.' },
  { key: 'accounts', title: 'New accounts', on: 'Everybody can sign in.', off: 'Only people who have an account already can sign in.' },
]

function Switches() {
  const [rules, setRules] = useState<Rules>()
  const [problem, setProblem] = useState('')
  useEffect(() => void api<Rules>('GET', '/desk/rules').then(setRules, (error: Error) => setProblem(error.message)), [])
  async function save(changes: Partial<Rules>) {
    const before = rules!
    setRules({ ...before, ...changes })
    setProblem('')
    try {
      await api('PUT', '/desk/rules', { ...before, ...changes })
      await refresh()
    } catch (error) {
      setRules(before)
      setProblem((error as Error).message)
    }
  }
  return (
    <Frame name="Switches" className="self-start">
      {rules && (
        <ul className="space-y-9">
          {SWITCHES.map(({ key, title, on, off }) => (
            <li key={key} className="flex items-center gap-5">
              <Lever on={rules[key]} label={title} onTurn={() => void save({ [key]: !rules[key] })} />
              <div><p className="title text-lg leading-tight">{title}</p><p className="mt-0.5 text-sm text-muted">{rules[key] ? on : off}</p></div>
            </li>
          ))}
          <li className={`flex items-center gap-5 transition-opacity ${rules.free ? '' : 'opacity-40'}`}>
            <input type="number" min={0} max={500} aria-label="Free interviews on one day" disabled={!rules.free} defaultValue={rules.calls} onBlur={(e) => e.target.value !== '' && e.target.checkValidity() && Number(e.target.value) !== rules.calls && void save({ calls: Number(e.target.value) })} className="field w-16 px-1! text-center text-xl font-bold" />
            <div><p className="title text-lg leading-tight">Free interviews on one day</p><p className="mt-0.5 text-sm text-muted">For all visitors together. The free quota of Cloudflare has room for about 20, and one needs about 440 of its 10,000 units.</p></div>
          </li>
        </ul>
      )}
      {problem && <p role="alert" className="mt-4 text-fail">{problem}</p>}
    </Frame>
  )
}

/** A light switch on the wall. The lamp shows green when it is on. */
const Lever = ({ on, label, onTurn }: { on: boolean; label: string; onTurn: () => void }) => (
  <button role="switch" aria-checked={on} aria-label={label} onClick={onTurn} className="group relative h-20 w-16 shrink-0 rounded-xl border-[1.5px] border-edge bg-raised">
    <i aria-hidden className={`absolute top-1.5 left-1/2 size-2 -translate-x-1/2 rounded-full border border-edge transition-colors ${on ? 'bg-pass' : 'bg-transparent'}`} />
    <i aria-hidden className="absolute inset-x-4 top-5 bottom-3 rounded-md border-[1.5px] border-edge bg-panel" />
    <i aria-hidden className={`absolute inset-x-[1.15rem] h-6 rounded-[5px] border-[1.5px] border-edge transition-[top,background-color] duration-300 ease-spring ${on ? 'top-[1.35rem] bg-ink' : 'top-[2.45rem] bg-line'}`} />
    <span aria-hidden className="absolute inset-x-0 -bottom-5.5 text-xs font-bold text-muted">{on ? 'on' : 'off'}</span>
  </button>
)
