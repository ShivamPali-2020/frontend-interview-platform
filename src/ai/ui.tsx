import { motion } from 'motion/react'
import { useId, useState, type ReactNode } from 'react'
import { Blocks } from '../learn/Blocks'
import { parseAnswer, type Example } from '../learn/teaching'
import { useAsk, type AiError } from './ask'
import { PROVIDERS, providers, type Provider, type Question } from './config'

const External = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer" className="text-accent underline">{children}</a>
)

type ChoiceProps<T> = { label: string; options: T[]; value: T; show?: (option: T) => string; onChange: (option: T) => void }

export function Choice<T extends string | number>({ label, options, value, show = String, onChange }: ChoiceProps<T>) {
  const id = useId()
  return (
    <div role="group" aria-label={label} className="grid gap-x-5 gap-y-2 text-sm sm:grid-cols-[4.5rem_minmax(0,1fr)] sm:items-center">
      <span className="text-muted">{label}</span>
      <div className="flex flex-wrap gap-1">
        {options.map((option) => (
          <button key={option} aria-pressed={option === value} onClick={() => onChange(option)} className={`relative rounded-full px-3.5 py-1.5 ${option === value ? 'font-medium text-canvas' : 'text-muted hover:text-ink'}`}>
            {option === value && <motion.span layoutId={id} className="absolute inset-0 rounded-full bg-accent" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
            <span className="relative">{show(option)}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export const nameOf = (provider: Provider) => PROVIDERS[provider].name

/** Where to get a key, and what it costs. */
const KEYS: Record<Provider, { site: string; href: string; note: ReactNode }> = {
  claude: {
    site: 'the Claude Console',
    href: 'https://platform.claude.com/keys/api-keys',
    note: <>The account needs credit. Some Claude plans <External href="https://platform.claude.com/docs/en/about-claude/api-credits-for-subscribers">include some every month</External>.</>,
  },
  gemini: {
    site: 'Google AI Studio',
    href: 'https://aistudio.google.com/apikey',
    note: 'Without billing it is free up to a limit, and Google may use what you send to improve its products. A new key can take a minute to work.',
  },
  openai: {
    site: 'the OpenAI platform',
    href: 'https://platform.openai.com/api-keys',
    note: 'The account needs credit, at least $5. ChatGPT Plus does not include any.',
  },
}

type ConnectProps = { problem: string; provider: Provider; onChoose?: (provider: Provider) => void; onRetry: () => void }

/** What to do when the key is missing or wrong. With `onChoose`, any of the services will do. */
export function Connect({ problem, provider, onChoose, onRetry }: ConnectProps) {
  const { site, href, note } = KEYS[provider]
  return (
    <section role="alert" className="max-w-prose rounded-2xl border border-accent/50 bg-accent/10 p-5 text-sm leading-relaxed">
      <h2 className="font-display text-xl font-semibold text-accent">Connect {nameOf(provider)} first</h2>
      <p className="mt-1 text-muted">{problem} This part of the app talks to {onChoose ? 'an AI service' : nameOf(provider)} with your own key.</p>
      {onChoose && <div className="mt-4"><Choice label="Service" options={providers} show={nameOf} value={provider} onChange={onChoose} /></div>}
      <ol className="mt-4 list-decimal space-y-2 pl-5 marker:text-accent">
        <li>Open <External href={href}>{site}</External> and create a key. {note}</li>
        <li>
          In the project folder, add this line to the file <code className="font-mono">.env.local</code>, or create it:
          <code className="mt-1.5 block rounded-md border border-line bg-panel px-3 py-2 font-mono">{PROVIDERS[provider].key}=your key</code>
        </li>
        <li>Save it. The dev server notices the file and restarts.</li>
      </ol>
      <p className="mt-4 text-muted">The key stays on this computer. The browser never gets it, and Git ignores the file.</p>
      <button className="btn-primary mt-4" onClick={onRetry}>Check again</button>
    </section>
  )
}

export function Problem({ error, onRetry }: { error: AiError; onRetry: () => void }) {
  const [provider, choose] = useState(error.setup)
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
