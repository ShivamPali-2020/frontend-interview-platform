import { useLiveQuery } from 'dexie-react-hooks'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect } from 'react'
import { Link, useLocation } from 'react-router'
import { useAccount } from '@/lib/account'
import { getAttempts, getSetting, isFullPass, saveSetting } from '@/lib/db'
import { cardOf } from '@/lib/registry'
import { begin, isTime, later } from './support'

/** A small note in the corner, some solved problems apart. It never covers an exercise or an interview. */
export function Reminder() {
  const { pathname } = useLocation()
  const state = useLiveQuery(async () => {
    const [attempts, saved] = await Promise.all([getAttempts(), getSetting('support')])
    return { solved: new Set(attempts.filter(isFullPass).map((a) => a.missionId)).size, saved }
  })
  // The first visit starts the count, so that nobody is asked for what they solved before.
  useEffect(() => {
    if (state && !state.saved) void saveSetting('support', begin(state.solved))
  }, [state])
  if (!state?.saved) return null
  const { solved, saved } = state
  const quiet = cardOf(pathname.split('/').at(-1)) || pathname.startsWith('/interview') || pathname.endsWith('/rapid') || pathname === '/support'
  const end = () => void saveSetting('support', { ...saved, ended: true })
  const wait = () => void saveSetting('support', later(solved, saved))

  return (
    <AnimatePresence>
      {!quiet && isTime(solved, saved) && (
        <motion.aside data-note="yellow" aria-label="Support" className="note fixed right-5 bottom-5 z-20 w-72" initial={{ opacity: 0, y: 90, rotate: 6 }} animate={{ opacity: 1, y: 0, rotate: -1.5 }} exit={{ opacity: 0, y: 90, rotate: 6, transition: { duration: 0.25 } }} transition={{ type: 'spring', stiffness: 160, damping: 16, delay: 1.2 }}>
          <p className="title text-lg leading-tight">{solved - saved.solved} more solved. Well done!</p>
          <p className="mt-1 text-sm">If the Gym helps you, help it back. A kind word is enough, too.</p>
          <div className="mt-3 flex gap-2">
            <Link to="/support" className="btn-primary" onClick={wait}>Spot me</Link>
            <button className="btn" onClick={wait}>Not now</button>
          </div>
          <p className="mt-3 flex justify-between text-sm">
            <button className="underline" onClick={end}>I already did</button>
            <button className="underline" onClick={end}>Never again</button>
          </p>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}

/** At the end of an exercise: the shortest way to say that something is not right. `what` is the question, if there are several on the page. */
export function Wrong({ what }: { what?: string }) {
  const { pathname } = useLocation()
  const { messages } = useAccount()
  return messages && <p className="text-sm text-muted">Is something wrong here? <Link to={`/support?${new URLSearchParams({ about: pathname, ...(what && { what }) })}#write`} className="font-semibold underline hover:text-ink">Tell us</Link></p>
}
