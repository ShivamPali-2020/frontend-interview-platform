import { useLiveQuery } from 'dexie-react-hooks'
import { motion } from 'motion/react'
import { Link } from 'react-router'
import { Icon } from '@/design/Icon'
import { atHome, useAccount } from '@/lib/account'
import { getInterviews, getSetting, saveSetting, startOfDay } from '@/lib/db'
import { Face } from './Face'
import { callerOf, PEOPLE, type Name } from './people'
import { DEFENCE, FREE, type Setup } from './rounds'

const today = () => startOfDay(Date.now())
/** Who calls today. */
const caller = () => callerOf(Math.round(today() / 86_400_000))

type RingProps = { who: Name; title: string; about: string; to: string; onLater?: () => void; delay?: number }

/** Somebody calls. There is no sound, because nobody expects one from a website. */
const Ring = ({ who, title, about, to, onLater, delay = 0 }: RingProps) => (
  <motion.aside aria-label={title} initial={{ opacity: 0, y: -26, rotate: -1.5 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 17, delay }} className="sheet flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3">
    <span data-note={PEOPLE[who].colour} data-state="resting" className="ringing relative size-13 shrink-0 rounded-full border-[1.5px] border-edge bg-note"><span className="block size-full overflow-hidden rounded-full"><Face name={who} /></span></span>
    <p className="min-w-44 flex-1 leading-snug text-pretty text-muted"><b className="title block text-lg text-ink">{title}</b>{about}</p>
    <span className="flex gap-2">
      <Link to={to} className="btn-call py-2"><Icon name="phone" className="size-4.5" /> Pick up</Link>
      {onLater && <button className="btn py-2" onClick={onLater}>Later</button>}
    </span>
  </motion.aside>
)

/** Whether somebody may call today: until you say "Later" or have had an interview, and only if there is an AI for it. Nothing while it loads. */
export function useCalls() {
  const { services, call } = useAccount()
  const quiet = useLiveQuery(async () => {
    const [later = 0, past] = await Promise.all([getSetting('later'), getInterviews()])
    return later >= today() || past.some(({ startedAt }) => startedAt >= today())
  })
  return quiet === undefined ? undefined : !quiet && (atHome || services.length > 0 || call === 'free')
}

/** Without an AI of your own, a call is free but shorter. */
const useMinutes = (minutes: number) => (useAccount().services.length || atHome ? minutes : FREE)

/** What to talk about, if this is the topic that you practise. */
const ROUND: Record<string, Setup['topic']> = { react: 'React', css: 'React', 'system-design': 'System design' }

/** The call of the day, on the start page. */
export function DailyCall({ track = '' }: { track?: string }) {
  const who = caller()
  const round = ROUND[track] ?? 'JavaScript'
  const minutes = useMinutes(15)
  return (
    <Ring
      who={who}
      title={`${who} wants to interview you`}
      about={`${round}, ${minutes} minutes${minutes === FREE ? ', free' : ''}. You talk, and an AI answers.`}
      to={`/interview?${new URLSearchParams({ round, minutes: String(minutes), who })}`}
      onLater={() => void saveSetting('later', today())}
    />
  )
}

/** After you have solved something. */
export function DefendIt({ slug }: { slug: string }) {
  const { logins } = useAccount()
  const who = caller()
  const minutes = useMinutes(DEFENCE)
  if (!atHome && !logins.length) return null
  return <Ring who={who} title="Now defend it" about={`${who} wants to know why you wrote it like this. ${minutes} minutes about your own code.`} to={`/interview?${new URLSearchParams({ defend: slug, who })}`} delay={0.9} />
}
