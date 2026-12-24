import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { Blocks } from '../learn/Blocks'
import { parseAnswer, type Example } from '../learn/teaching'
import { useAsk, type ClaudeError } from './ask'
import type { Question } from './config'

const External = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer" className="text-accent underline">{children}</a>
)

/** What to do when the key is missing or wrong. */
export function Connect({ problem, onRetry }: { problem: string; onRetry: () => void }) {
  return (
    <section role="alert" className="max-w-prose rounded-2xl border border-accent/50 bg-accent/10 p-5 text-sm leading-relaxed">
      <h2 className="font-display text-xl font-semibold text-accent">Connect Claude first</h2>
      <p className="mt-1 text-muted">{problem} This part of the app talks to Claude with your own key.</p>
      <ol className="mt-4 list-decimal space-y-2 pl-5 marker:text-accent">
        <li>Create a key in the <External href="https://platform.claude.com/keys/api-keys">Claude Console</External>. The account needs credit. Some Claude plans <External href="https://platform.claude.com/docs/en/about-claude/api-credits-for-subscribers">include some every month</External>.</li>
        <li>
          In the project folder, create a file called <code className="font-mono">.env.local</code> with this line:
          <code className="mt-1.5 block rounded-md border border-line bg-panel px-3 py-2 font-mono">ANTHROPIC_API_KEY=your key</code>
        </li>
        <li>Save it. The dev server notices the file and restarts.</li>
      </ol>
      <p className="mt-4 text-muted">The key stays on this computer. The browser never gets it, and Git ignores the file.</p>
      <button className="btn-primary mt-4" onClick={onRetry}>Check again</button>
    </section>
  )
}

export function Problem({ error, onRetry }: { error: ClaudeError; onRetry: () => void }) {
  if (error.setup) return <Connect problem={error.message} onRetry={onRetry} />
  return (
    <p role="alert" className="flex flex-wrap items-center gap-3 text-sm text-fail">
      {error.message} <button className="btn" onClick={onRetry}>Try again</button>
    </p>
  )
}

/** Something Claude wrote, laid out like a lesson. */
export const Written = ({ text, open, onRun }: { text: string; open?: Example; onRun?: (example: Example) => void }) => (
  <Blocks items={parseAnswer(text)} open={open} onRun={onRun} />
)

export const Thinking = ({ label = 'Claude is thinking' }) => (
  <p role="status" className="flex items-center gap-2 text-sm text-muted">
    <span aria-hidden className="flex gap-1">
      {[0, 1, 2].map((i) => <motion.span key={i} className="size-1.5 rounded-full bg-accent" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }} />)}
    </span>
    {label}
  </p>
)

export const price = (dollars: number) => (dollars < 0.01 ? 'less than $0.01' : `about $${dollars.toFixed(2)}`)

type AskProps = { label: string; question: () => Question; saved?: string; disabled?: boolean; onDone: (text: string) => void }

/** A button that asks Claude one question. The answer appears below it. */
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
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-1 w-full border-l-2 border-accent pl-4 leading-relaxed">
          {error ? <Problem error={error} onRetry={ask} /> : busy && !text ? <Thinking /> : <Written text={shown!} />}
        </motion.div>
      )}
    </>
  )
}
