import { useLiveQuery } from 'dexie-react-hooks'
import { AnimatePresence } from 'motion/react'
import { lazy, Suspense } from 'react'
import { Link, useLocation } from 'react-router'
import { useAccount } from '@/lib/account'
import { getAttempts, getSetting, isFullPass, saveSetting } from '@/lib/db'
import { cardOf } from '@/lib/registry'
import { isTime, rest } from './support'

const SetDone = lazy(() => import('./SetDone'))

/** Celebrates every five solved problems, and asks for support. It never covers an exercise or an interview, so it waits until you come out. */
export function Reminder() {
  const { pathname } = useLocation()
  const state = useLiveQuery(async () => {
    const [attempts, saved] = await Promise.all([getAttempts(), getSetting('support')])
    return { solved: new Set(attempts.filter(isFullPass).map((a) => a.missionId)).size, saved }
  })
  const quiet = cardOf(pathname.split('/').at(-1)) || pathname.startsWith('/interview') || pathname.endsWith('/rapid') || pathname === '/support'
  return (
    <Suspense>
      <AnimatePresence>
        {state && !quiet && isTime(state.solved, state.saved) && <SetDone solved={state.solved} onRest={(days) => void saveSetting('support', rest(state.solved, days))} />}
      </AnimatePresence>
    </Suspense>
  )
}

/** At the end of an exercise: the shortest way to say that something is not right. `what` is the question, if there are several on the page. */
export function Wrong({ what }: { what?: string }) {
  const { pathname } = useLocation()
  const { messages } = useAccount()
  return messages && <p className="text-sm text-muted">Is something wrong here? <Link to={`/support?${new URLSearchParams({ about: pathname, ...(what && { what }) })}#write`} className="font-semibold underline hover:text-ink">Tell us</Link></p>
}
