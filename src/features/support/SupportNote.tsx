import { useLiveQuery } from 'dexie-react-hooks'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { cardOf } from '@/lib/registry'
import { getAttempts, getSetting, isFullPass, saveSetting } from '@/lib/db'
import { begin, canSupport, isTime, later, SUPPORT, upiLink } from './support'

export function SupportButton() {
  const dialog = useRef<HTMLDialogElement>(null)
  return canSupport && (
    <>
      <button className="font-bold underline decoration-2 underline-offset-4 hover:text-accent" onClick={() => dialog.current?.showModal()}>Support me if it helped you</button>
      <Thanks dialog={dialog} />
    </>
  )
}

function Thanks({ dialog }: { dialog: React.RefObject<HTMLDialogElement | null> }) {
  const [code, setCode] = useState('')
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (SUPPORT.upi) void import('uqr').then(({ renderSVG }) => setCode(renderSVG(upiLink, { border: 2 })))
  }, [])
  return (
    // A click next to the note closes it.
    <dialog ref={dialog} data-note="yellow" className="note m-auto w-[min(24rem,calc(100vw-2rem))] p-7! backdrop:bg-pen/50 not-open:hidden" onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
      <h2 className="title text-3xl">Thank you!</h2>
      <p className="mt-2">Engineering Gym is free, and it stays free. If it helped you, a coffee keeps it growing.</p>
      {SUPPORT.coffee && <a href={SUPPORT.coffee} target="_blank" rel="noreferrer" className="btn-primary mt-5 py-2.5 text-base">Buy me a coffee</a>}
      {SUPPORT.upi && (
        <div className="mt-5 text-center">
          <div role="img" aria-label="UPI code to scan" className="mx-auto w-48 bg-white p-1" dangerouslySetInnerHTML={{ __html: code }} />
          <p className="mt-2 text-sm">Scan it with any UPI app</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <a href={upiLink} className="btn sm:hidden">Pay with UPI</a>
            <button className="btn" onClick={() => void navigator.clipboard.writeText(SUPPORT.upi).then(() => setCopied(true))}>{copied ? 'Copied' : SUPPORT.upi}</button>
          </div>
        </div>
      )}
      <button className="btn mt-6 self-center" onClick={() => dialog.current?.close()}>Close</button>
    </dialog>
  )
}

/** A small note in the corner, some solved problems apart. It never covers an exercise or an interview. */
export const Reminder = () => canSupport && <Nudge />

function Nudge() {
  const { pathname } = useLocation()
  const dialog = useRef<HTMLDialogElement>(null)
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
  const quiet = cardOf(pathname.split('/').at(-1)) || pathname.startsWith('/interview') || pathname === '/questions' || pathname.endsWith('/rapid')
  const end = () => void saveSetting('support', { ...saved, ended: true })

  return (
    <>
      <AnimatePresence>
        {!quiet && isTime(solved, saved) && (
          <motion.aside data-note="yellow" aria-label="Support" className="note fixed right-5 bottom-5 z-20 w-72" initial={{ opacity: 0, y: 90, rotate: 6 }} animate={{ opacity: 1, y: 0, rotate: -1.5 }} exit={{ opacity: 0, y: 90, rotate: 6, transition: { duration: 0.25 } }} transition={{ type: 'spring', stiffness: 160, damping: 16, delay: 1.2 }}>
            <p className="title text-lg leading-tight">{solved - saved.solved} more solved. Well done!</p>
            <p className="mt-1 text-sm">If the Gym helps you, you can buy its maker a coffee.</p>
            <div className="mt-3 flex gap-2">
              <button className="btn-primary" onClick={() => dialog.current?.showModal()}>Support</button>
              <button className="btn" onClick={() => void saveSetting('support', later(solved, saved))}>Not now</button>
            </div>
            <p className="mt-3 flex justify-between text-sm">
              <button className="underline" onClick={end}>I already did</button>
              <button className="underline" onClick={end}>Never again</button>
            </p>
          </motion.aside>
        )}
      </AnimatePresence>
      <Thanks dialog={dialog} />
    </>
  )
}
