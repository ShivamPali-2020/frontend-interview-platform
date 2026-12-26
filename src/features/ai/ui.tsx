import { motion } from 'motion/react'
import { useState } from 'react'
import { Blocks } from '@/design/Blocks'
import { parseAnswer, type Example } from '@/lib/teaching'
import { useAccount } from '@/lib/account'
import { serviceFor, useAsk } from './ask'
import { nameOf, type AiError, type Question } from './config'
import { Connect, Services } from './Connect'

/** What went wrong, and what you can do about it. */
export function Problem({ error: { message, setup }, onRetry }: { error: AiError; onRetry: () => void }) {
  const { services } = useAccount()
  const [switching, setSwitching] = useState(false)
  if (setup || switching) return <Connect problem={message} provider={setup} broken={setup && [setup]} onRetry={onRetry} />
  return (
    <div role="alert" className="flex flex-wrap items-center gap-2 text-sm text-fail">
      <p className="mr-1">{message}</p>
      <button className="btn" onClick={onRetry}>Try again</button>
      <button className="btn" onClick={() => setSwitching(true)}>{services.length ? 'Switch to another AI' : 'Connect your own AI'}</button>
    </div>
  )
}

/** Something the AI wrote, laid out like a lesson. */
export const Written = ({ text, open, onRun }: { text: string; open?: Example; onRun?: (example: Example) => void }) => (
  <Blocks items={parseAnswer(text)} open={open} onRun={onRun} />
)

export const Thinking = ({ label = 'Thinking' }) => (
  <p role="status" className="flex items-center gap-2 text-sm text-muted">
    <span aria-hidden className="flex gap-1">
      {[0, 1, 2].map((i) => <motion.span key={i} className="size-1.5 rounded-full bg-accent" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }} />)}
    </span>
    {label}
  </p>
)

/** Who answers a short question at the moment. You can switch right there. */
export function Who() {
  const account = useAccount()
  const [open, setOpen] = useState(false)
  const service = serviceFor({ task: 'tutor' }, account)
  if (!service) return null
  const free = service === 'free'
  return (
    <div className="text-sm text-muted">
      {free ? `${account.free} free ${account.free === 1 ? 'answer' : 'answers'} left today.` : `${nameOf(service)} answers.`}{' '}
      <button type="button" aria-expanded={open} className="font-semibold underline hover:text-accent" onClick={() => setOpen(!open)}>{open ? 'Close' : free ? 'Connect your own AI' : 'Switch'}</button>
      {open && <div className="mt-2 text-ink"><Services onSwitch={() => setOpen(false)} /></div>}
    </div>
  )
}

export const price = (dollars: number) => (dollars < 0.01 ? 'less than $0.01' : `about $${dollars.toFixed(2)}`)

type AskProps = { label: string; question: () => Question; saved?: string; disabled?: boolean; onDone: (text: string) => void }

/** A button that asks the AI one question. The answer appears below it. */
export function Ask({ label, question, saved, disabled, onDone }: AskProps) {
  const { text, busy, error, run, stop } = useAsk()
  const shown = text || saved
  async function ask() {
    const answer = await run(question())
    if (answer) onDone(answer.text)
  }
  return (
    <>
      <button className="btn" disabled={disabled && !busy} onClick={busy ? stop : ask}>{busy ? 'Stop' : saved ? `${label} again` : label}</button>
      {(shown || busy || error) && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-1 w-full border-l-[3px] border-accent pl-4 leading-relaxed">
          {error ? <Problem error={error} onRetry={ask} /> : busy && !text ? <Thinking /> : <><Written text={shown!} />{text && !busy && <div className="mt-3"><Who /></div>}</>}
        </motion.div>
      )}
    </>
  )
}
