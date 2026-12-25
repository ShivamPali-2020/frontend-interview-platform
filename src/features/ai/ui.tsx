import { motion } from 'motion/react'
import { useState } from 'react'
import { Blocks } from '@/design/Blocks'
import { parseAnswer, type Example } from '@/lib/teaching'
import { useAccount } from '@/lib/account'
import { serviceFor, useAsk } from './ask'
import { nameOf, type AiError, type Question } from './config'
import { Connect } from './Connect'

export function Problem({ error, onRetry }: { error: AiError; onRetry: () => void }) {
  const [provider, choose] = useState(error.setup)
  if (provider) return <Connect problem={error.message} provider={provider} broken={[error.setup!]} onChoose={error.any ? choose : undefined} onRetry={onRetry} />
  return (
    <p role="alert" className="flex flex-wrap items-center gap-3 text-sm text-fail">
      {error.message} <button className="btn" onClick={onRetry}>Try again</button>
    </p>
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

/** Who answers a short question at the moment. */
export function useWho() {
  const account = useAccount()
  const service = serviceFor({ task: 'tutor' }, account)
  return service === 'free' ? `${account.free} free ${account.free === 1 ? 'answer' : 'answers'} left today` : service && `${nameOf(service)} answers`
}

export const price = (dollars: number) => (dollars < 0.01 ? 'less than $0.01' : `about $${dollars.toFixed(2)}`)

type AskProps = { label: string; question: () => Question; saved?: string; disabled?: boolean; onDone: (text: string) => void }

/** A button that asks the AI one question. The answer appears below it. */
export function Ask({ label, question, saved, disabled, onDone }: AskProps) {
  const { text, busy, error, run, stop } = useAsk()
  const who = useWho()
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
          {error ? <Problem error={error} onRetry={ask} /> : busy && !text ? <Thinking /> : <><Written text={shown!} />{text && !busy && who && <p className="mt-3 text-sm text-muted">{who}</p>}</>}
        </motion.div>
      )}
    </>
  )
}
