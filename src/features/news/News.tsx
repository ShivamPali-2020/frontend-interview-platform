import { useLiveQuery } from 'dexie-react-hooks'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { useAccount } from '@/lib/account'
import { getSetting, saveSetting } from '@/lib/db'
import { isFresh, useLetters } from './letters'

/** A note at the entrance: something for you, or news from the team. You take it down for yourself. */
export function News() {
  const { news } = useAccount()
  const taken = useLiveQuery(async () => (await getSetting('news')) ?? 0)
  const fresh = useLetters().find(isFresh)
  if (fresh?.answer) return <Paper label="For you" text="The team has answered your message." to="/support#letters" go="Read it" />
  if (fresh) return <Paper label="Thank you!" text="Your treat stands on the wall now, and everybody can see it." to="/support#wall" go="Have a look" />
  if (!news || taken === undefined || taken === news.id) return null
  return <Paper label="New" text={news.text} to={news.to} go="Have a look" onClose={() => void saveSetting('news', news.id)} />
}

export function Paper({ label, text, to, go, onClose }: { label: string; text: string; to?: string; go: string; onClose?: () => void }) {
  const link = 'font-bold whitespace-nowrap underline decoration-2 underline-offset-4 hover:text-accent'
  return (
    <aside aria-label={label} data-note="yellow" className="note stick mx-auto mt-4 mb-1 w-fit max-w-[min(46rem,calc(100%-2.5rem))] flex-row! items-center gap-x-4 rounded-[3px_3px_16px_3px]! py-2.5! full:hidden" style={{ '--tilt': '-0.5deg' } as React.CSSProperties}>
      <span className="hand text-2xl leading-none text-accent">{label}</span>
      <p className="min-w-0 leading-snug font-medium text-pretty">{text} {to && <Way to={to} className={link}>{go}</Way>}</p>
      {onClose && <button aria-label="Take the note down" className="-mr-2 grid size-8 shrink-0 place-items-center rounded-full text-xl leading-none hover:bg-pen/10" onClick={onClose}>×</button>}
    </aside>
  )
}

/** An address of this site, or a whole one, which opens next to it. */
export const Way = ({ to, className, children }: { to: string; className?: string; children: ReactNode }) =>
  to.startsWith('/') ? <Link to={to} className={className}>{children}</Link> : <a href={to} target="_blank" rel="noreferrer" className={className}>{children}</a>
