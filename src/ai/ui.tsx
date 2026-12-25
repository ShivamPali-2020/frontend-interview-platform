import { motion } from 'motion/react'
import { useState, type ReactNode } from 'react'
import { Blocks } from '../learn/Blocks'
import { parseAnswer, type Example } from '../learn/teaching'
import { useAsk, type AiError } from './ask'
import { PROVIDERS, providers, type Provider, type Question } from './config'

const External = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer" className="text-accent underline">{children}</a>
)

export const nameOf = (provider: Provider) => PROVIDERS[provider].name

/** Where to get a key, and what it costs. */
const KEYS: Record<Provider, { site: string; href: string; cost: string; note: ReactNode }> = {
  claude: {
    site: 'the Claude Console',
    href: 'https://platform.claude.com/keys/api-keys',
    cost: 'needs credit',
    note: <>The account needs credit. The plans Max, Ultra and Team <External href="https://platform.claude.com/docs/en/about-claude/api-credits-for-subscribers">include some every month</External>, but Pro does not.</>,
  },
  gemini: {
    site: 'Google AI Studio',
    href: 'https://aistudio.google.com/apikey',
    cost: 'free up to a limit',
    note: 'Without billing it is free for some requests a day, and Google may use what you send to improve its products. A new key can take a minute to work.',
  },
  openai: {
    site: 'the OpenAI platform',
    href: 'https://platform.openai.com/api-keys',
    cost: 'needs credit',
    note: 'The account needs credit, at least $5. ChatGPT Plus does not include any.',
  },
}

function Steps({ provider }: { provider: Provider }) {
  const { site, href, note } = KEYS[provider]
  return (
    <motion.ol initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="list-decimal space-y-2 pl-5 marker:text-accent">
      <li>Open <External href={href}>{site}</External> and create a key. {note}</li>
      <li>
        In the project folder, add this line to the file <code className="font-mono">.env.local</code>, or create it:
        <code className="mt-1.5 block rounded-md border border-line bg-panel px-3 py-2 font-mono">{PROVIDERS[provider].key}=your key</code>
      </li>
      <li>Save it. The dev server notices the file and restarts.</li>
    </motion.ol>
  )
}

type ConnectProps = { problem: string; provider: Provider; onChoose?: (provider: Provider) => void; onRetry: () => void }

/** What to do when the key is missing or wrong. With `onChoose`, any of the services will do. */
export function Connect({ problem, provider, onChoose, onRetry }: ConnectProps) {
  return (
    <section className="max-w-prose rounded-2xl border border-accent/50 bg-accent/10 p-5 text-sm leading-relaxed">
      <h2 className="font-display text-xl font-semibold text-accent">Connect {onChoose ? 'one of these' : nameOf(provider)} first</h2>
      <p role="alert" className="mt-1 mb-4 text-muted">{problem} {onChoose ? 'One key of your own is enough.' : `This part of the app talks to ${nameOf(provider)} with your own key.`}</p>
      {onChoose ? (
        <ul className="divide-y divide-accent/25 border-y border-accent/25">
          {providers.map((p) => (
            <li key={p}>
              <button aria-expanded={p === provider} aria-disabled={p === provider} onClick={() => onChoose(p)} className="flex w-full items-baseline gap-3 py-3 text-left aria-expanded:cursor-default not-aria-expanded:hover:text-accent">
                <span className="mr-auto font-display text-base font-medium">{nameOf(p)}</span>
                <span className="text-muted">{KEYS[p].cost}</span>
                <span aria-hidden className="w-2 text-faint">{p !== provider && '+'}</span>
              </button>
              {p === provider && <div className="pt-1 pb-4"><Steps provider={p} /></div>}
            </li>
          ))}
        </ul>
      ) : <Steps provider={provider} />}
      <p className="mt-4 text-muted">The key stays on this computer. The browser never gets it, and Git ignores the file.</p>
      <button className="btn-primary mt-4" onClick={onRetry}>Check again</button>
    </section>
  )
}

export function Problem({ error, onRetry }: { error: AiError; onRetry: () => void }) {
  // If any of them will do, the free one is open.
  const [provider, choose] = useState(error.any && error.setup ? providers[0] : error.setup)
  if (provider) return <Connect problem={error.message} provider={provider} onChoose={error.any ? choose : undefined} onRetry={onRetry} />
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
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-1 w-full border-l-2 border-accent pl-4 leading-relaxed">
          {error ? <Problem error={error} onRetry={ask} /> : busy && !text ? <Thinking /> : <Written text={shown!} />}
        </motion.div>
      )}
    </>
  )
}
