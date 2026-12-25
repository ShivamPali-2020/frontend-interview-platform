import { useState } from 'react'
import { Link } from 'react-router'
import { Frame, Tally, Tick } from '@/design/board'
import { Avatar } from '@/features/account/Avatar'
import { refresh, useAccount } from '@/lib/account'
import { api, type Challenge, type Partner } from '@/lib/api'
import { cardOf } from '@/lib/registry'
import { daysOf } from '@/lib/summary'
import type { Row } from '@/lib/useProgress'
import { firstName, summaryFrom } from './friend'

const WEEK = 7 * 86_400_000

/** Two people who practise together. Both see the days and the solved problems of the other, and nothing else. */
export function Partners({ rows }: { rows: Row[] }) {
  const { person, partners, challenges } = useAccount()
  if (!person) return null
  return (
    <Frame name="Partners" id="partners" className="lg:col-span-2">
      {partners.length > 0 && (
        <ul className="mb-7 grid gap-5 md:grid-cols-2">
          {partners.map((partner) => <li key={partner.id}><Friend partner={partner} rows={rows} challenges={challenges.filter((c) => [c.sender, c.receiver].includes(partner.id))} /></li>)}
        </ul>
      )}
      <Invite first={!partners.length} />
    </Frame>
  )
}

function Friend({ partner, rows, challenges }: { partner: Partner; rows: Row[]; challenges: Challenge[] }) {
  const summary = summaryFrom(partner)
  const days = daysOf(summary)
  const name = firstName(partner)
  const solved = Object.entries(summary.solved).toSorted(([, a], [, b]) => b - a)
  const thisWeek = solved.filter(([, at]) => at > Date.now() - WEEK).length
  const ahead = solved.flatMap(([slug]) => rows.find((row) => row.slug === slug && !row.open) ?? []).slice(0, 3)
  const remove = () => confirm(`Stop practising with ${partner.name}? Neither of you will see the other any more.`) && void api('DELETE', `/partners/${partner.id}`).then(refresh)

  return (
    <article className="sheet flex h-full flex-col gap-4 p-5 text-sm">
      <header className="flex items-center gap-3">
        <Avatar person={partner} className="size-11 text-lg" />
        <div className="mr-auto">
          <h3 className="title text-lg">{partner.name}</h3>
          <p className="text-muted">{solved.length} solved{thisWeek > 0 && `, ${thisWeek} this week`}</p>
        </div>
        {days > 0 ? <Tally count={Math.min(days, 10)} /> : <span className="text-muted">rests today</span>}
      </header>
      {days > 0 && <p className="hand -mt-3 text-xl text-accent">{days} {days === 1 ? 'day' : 'days'} in a row</p>}
      {ahead.length > 0 && (
        <div>
          <p className="font-bold">{name} solved these, you have not</p>
          <ul className="mt-1 space-y-1">{ahead.map((row) => <li key={row.slug}><Link to={row.path} className="underline decoration-2 underline-offset-4 hover:text-accent">{row.title}</Link></li>)}</ul>
        </div>
      )}
      {challenges.length > 0 && (
        <div>
          <p className="font-bold">Challenges</p>
          <ul className="mt-1 space-y-1.5">
            {challenges.map(({ sender, slug }) => {
              const card = cardOf(slug)
              const theirs = sender === partner.id
              const done = theirs ? rows.find((row) => row.slug === slug)?.open : slug in summary.solved
              return card && (
                <li key={`${sender}${slug}`} className="flex items-center gap-2">
                  <span className="mr-auto"><Link to={card.path} className="underline decoration-2 underline-offset-4 hover:text-accent">{card.title}</Link> <span className="text-muted">{theirs ? 'for you' : `for ${name}`}</span></span>
                  {done && <span className="flex items-center gap-1 font-semibold text-pass"><Tick className="size-4" />Done</span>}
                  <button aria-label={`Take back ${card.title}`} title="Take it off the list" className="px-1 text-muted hover:text-fail" onClick={() => void api('DELETE', `/partners/${partner.id}/challenges/${slug}`).then(refresh)}>×</button>
                </li>
              )
            })}
          </ul>
        </div>
      )}
      <button className="mt-auto self-end text-muted underline hover:text-fail" onClick={remove}>Stop practising together</button>
    </article>
  )
}

/** A link for one person. It works once, for a week. */
function Invite({ first }: { first: boolean }) {
  const [link, setLink] = useState('')
  const [copied, setCopied] = useState(false)
  const [problem, setProblem] = useState('')

  async function create() {
    setProblem('')
    setCopied(false)
    try {
      const { token } = await api<{ token: string }>('POST', '/partners/invites')
      setLink(`${location.origin}/join/${token}`)
    } catch (error) {
      setProblem((error as Error).message)
    }
  }

  return (
    <div className="text-sm">
      {first && <p className="mb-4 max-w-prose text-muted">Practise with a friend. You see each other’s days and solved problems, send challenges, and compare your code after both have solved a problem. Notes, answers and failed runs stay private.</p>}
      {link ? (
        <div className="flex flex-wrap items-center gap-2">
          <input readOnly aria-label="Invitation" className="field min-w-0 flex-1 basis-72 font-mono" value={link} onFocus={(e) => e.target.select()} />
          <button className="btn-primary" onClick={() => void navigator.clipboard.writeText(link).then(() => setCopied(true))}>{copied ? 'Copied' : 'Copy the link'}</button>
          <p className="w-full text-muted">Send it to one friend. It works once, and for a week.</p>
        </div>
      ) : <button className={first ? 'btn-primary' : 'btn'} onClick={create}>Invite {first ? 'a friend' : 'another friend'}</button>}
      {problem && <p role="alert" className="mt-2 text-fail">{problem}</p>}
    </div>
  )
}
