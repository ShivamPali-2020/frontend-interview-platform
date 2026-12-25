import { motion } from 'motion/react'
import { useState, type SubmitEvent, type ReactNode } from 'react'
import { Tick } from '@/design/board'
import { SignIn } from '@/features/account/SignIn'
import { atHome, refresh, useAccount } from '@/lib/account'
import { api } from '@/lib/api'
import { connection } from './ask'
import { nameOf, PROVIDERS, providers, type Provider } from './config'
import { toOpenRouter } from './openrouter'

const External = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer" className="font-semibold text-accent underline">{children}</a>
)

/** Where to get a key, what it costs, and what the service does with your words. */
const KEYS: Record<Provider, { site: string; href: string; cost: string; note: ReactNode }> = {
  gemini: {
    site: 'Google AI Studio',
    href: 'https://aistudio.google.com/apikey',
    cost: 'free up to a limit',
    note: 'Without billing it is free for some requests a day, and Google may use what you send to improve its products. A new key can take a minute to work.',
  },
  openrouter: {
    site: 'OpenRouter',
    href: 'https://openrouter.ai/settings/keys',
    cost: 'free models',
    note: <>A free model answers, up to 50 times a day. It is another one each time, so some answers are better than others. <External href="https://openrouter.ai/settings/privacy">Your settings there</External> decide whether models may learn from your words.</>,
  },
  groq: {
    site: 'the Groq console',
    href: 'https://console.groq.com/keys',
    cost: 'free up to a limit',
    note: 'It answers very fast, but it cannot see drawings, and a long interview can reach its limit.',
  },
  claude: {
    site: 'the Claude Console',
    href: 'https://platform.claude.com/keys/api-keys',
    cost: 'needs credit',
    note: <>The account needs credit. The plans Max, Ultra and Team <External href="https://platform.claude.com/docs/en/about-claude/api-credits-for-subscribers">include some every month</External>, but Pro does not.</>,
  },
  openai: {
    site: 'the OpenAI platform',
    href: 'https://platform.openai.com/api-keys',
    cost: 'needs credit',
    note: 'The account needs credit, at least $5. ChatGPT Plus does not include any.',
  },
  grok: {
    site: 'the xAI console',
    href: 'https://console.x.ai',
    cost: 'needs credit',
    note: 'The account needs credit.',
  },
}

/** How to connect one service: with a login at OpenRouter, with a key, or with a file on your own computer. */
function Steps({ provider, onConnected }: { provider: Provider; onConnected?: (provider: Provider) => void }) {
  const { person } = useAccount()
  const { site, href, note } = KEYS[provider]
  if (person && provider === 'openrouter') {
    return (
      <div className="space-y-3">
        <p>{note}</p>
        <button className="btn-primary" onClick={() => void toOpenRouter()}>Connect with a login</button>
        <p className="text-muted">There is no key to copy. You come back here at once.</p>
      </div>
    )
  }
  return (
    <motion.ol initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="list-decimal space-y-2 pl-5 marker:font-bold marker:text-accent">
      <li>Open <External href={href}>{site}</External> and create a key. {note}</li>
      {person ? <li>Paste it here: <KeyField provider={provider} onConnected={onConnected} /></li> : (
        <>
          <li>
            In the project folder, add this line to the file <code className="font-mono">.env.local</code>, or create it:
            <code className="mt-1.5 block rounded-lg border-[1.5px] border-line bg-panel px-3 py-2 font-mono">{PROVIDERS[provider].key}=your key</code>
          </li>
          <li>Save the file.</li>
        </>
      )}
    </motion.ol>
  )
}

/** The key goes to our server, which locks it away. It stays only if it works. */
function KeyField({ provider, onConnected }: Parameters<typeof Steps>[0]) {
  const [key, setKey] = useState('')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')

  async function save(event: SubmitEvent) {
    event.preventDefault()
    setBusy(true)
    setProblem('')
    try {
      await api('PUT', `/ai/keys/${provider}`, { key: key.trim() })
      const result = await connection(provider)
      if (result === 'ready') onConnected?.(provider)
      else setProblem(result.message)
      if (result !== 'ready' && result.setup) await api('DELETE', `/ai/keys/${provider}`)
      await refresh()
    } catch (error) {
      setProblem((error as Error).message)
    }
    setBusy(false)
  }

  return (
    <form onSubmit={save} className="mt-1.5">
      <span className="flex gap-2">
        <input type="password" aria-label={`Your key for ${nameOf(provider)}`} autoComplete="off" spellCheck={false} required className="field min-w-0 flex-1 font-mono" value={key} onChange={(e) => setKey(e.target.value)} />
        <button className="btn-primary" disabled={busy}>{busy ? 'Trying it' : 'Save'}</button>
      </span>
      {problem && <span role="alert" className="mt-1.5 block text-fail">{problem}</span>}
    </form>
  )
}

type ServicesProps = { open?: Provider; broken?: Provider[]; onOpen: (provider: Provider) => void; onConnected?: (provider: Provider) => void }

/** All services. One of them is open and shows how to connect it. `broken` ones have a key that does not work. */
export function Services({ open, broken = [], onOpen, onConnected }: ServicesProps) {
  const { services, local } = useAccount()
  return (
    <ul className="divide-y-[1.5px] divide-line border-y-[1.5px] border-line text-sm leading-relaxed">
      {providers.map((p) => services.includes(p) && !broken.includes(p) ? (
        <li key={p} className="flex items-center gap-2 py-3">
          <span className="mr-auto text-base font-bold">{nameOf(p)}</span>
          <Tick className="size-4 text-pass" />
          {local.includes(p) ? <>Connected by <code className="font-mono">.env.local</code></> : <>Connected <button className="ml-2 underline hover:text-accent" onClick={() => void api('DELETE', `/ai/keys/${p}`).then(refresh)}>Disconnect</button></>}
        </li>
      ) : (
        <li key={p}>
          <button aria-expanded={p === open} aria-disabled={p === open} onClick={() => onOpen(p)} className="flex w-full items-baseline gap-3 py-3 text-left aria-expanded:cursor-default not-aria-expanded:hover:text-accent">
            <span className="mr-auto text-base font-bold">{nameOf(p)}</span>
            <span className="text-muted">{KEYS[p].cost}</span>
            <span aria-hidden className="w-2 text-faint">{p !== open && '+'}</span>
          </button>
          {p === open && <div className="pt-1 pb-4"><Steps provider={p} onConnected={onConnected} /></div>}
        </li>
      ))}
    </ul>
  )
}

type ConnectProps = { problem: string; provider: Provider; broken: Provider[]; onChoose?: (provider: Provider) => void; onRetry: () => void }

/** What to do before the AI can answer: sign in, and then connect an AI. With `onChoose`, any of the services will do. */
export function Connect({ problem, provider, broken, onChoose, onRetry }: ConnectProps) {
  const { logins, person, free, call } = useAccount()
  const [connected, setConnected] = useState<Provider>()
  const note = (title: string, content: ReactNode) => (
    <section data-note="green" className="note max-w-prose text-sm leading-relaxed">
      <h2 className="title mb-1 text-xl">{title}</h2>
      {content}
    </section>
  )
  if (!person && !atHome) {
    if (!logins.length) return note('Not on this site yet', <p>The AI needs a login, and this site does not have one yet. All problems and chapters work without it.</p>)
    const gifts = !free ? 'In the next step, you connect an AI of your own.'
      : call === 'free' ? `Then a first, short interview is free. So are hints, reviews and feedback, ${free} times a day. For more interviews, you connect an AI of your own.`
      : `Then hints, reviews and feedback are free, ${free} times a day. For an interview, you connect an AI of your own.`
    return note('Sign in first', <><p className="mb-4 text-muted">{gifts}</p><SignIn /></>)
  }
  if (connected) return note(`${nameOf(connected)} is connected`, <button className="btn-primary mt-3 self-start" onClick={onRetry}>Go on</button>)
  return note(onChoose ? 'Connect your AI' : `Connect ${nameOf(provider)}`, (
    <>
      <p role="alert" className="mb-4 text-muted">{problem} {onChoose ? 'One of these is enough.' : `You chose ${nameOf(provider)} here.`}</p>
      {onChoose ? <Services open={provider} broken={broken} onOpen={onChoose} onConnected={setConnected} /> : <Steps provider={provider} onConnected={setConnected} />}
      <p className="mt-4 text-muted">{person ? 'The server locks your key away and never shows it again, not even to you.' : 'The key stays on this computer. The browser never gets it, and Git ignores the file.'}</p>
      {!person && <button className="btn-primary mt-4 self-start" onClick={onRetry}>Check again</button>}
    </>
  ))
}

/** The same, if nobody has chosen a service yet. */
export function ConnectAny(props: Pick<ConnectProps, 'problem' | 'onRetry'>) {
  const [provider, choose] = useState(providers[0]!)
  return <Connect {...props} provider={provider} broken={[]} onChoose={choose} />
}
