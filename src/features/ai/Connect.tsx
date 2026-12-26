import { motion } from 'motion/react'
import { useState, type SubmitEvent, type ReactNode } from 'react'
import { Tick } from '@/design/board'
import { SignIn } from '@/features/account/SignIn'
import { atHome, disconnect, switchTo, useAccount } from '@/lib/account'
import { keyOf, saveKey } from '@/lib/keys'
import { connection } from './ask'
import { nameOf, PROVIDERS, providers, type Provider } from './config'
import { toOpenRouter } from './openrouter'

const External = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer" className="font-semibold text-accent underline">{children}</a>
)

/** Both are free. OpenRouter needs no key to copy, and Gemini does not pick another model for each question. */
const RECOMMENDED: Provider[] = ['openrouter', 'gemini']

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

/** How to connect one service: with a login at OpenRouter, or with a key. */
function Steps({ provider, onConnected }: { provider: Provider; onConnected?: (provider: Provider) => void }) {
  const { site, href, note } = KEYS[provider]
  if (provider === 'openrouter') {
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
      <li>Paste it here: <KeyField provider={provider} onConnected={onConnected} /></li>
      {atHome && <li className="list-none text-muted">On your own computer, <code className="font-mono">{PROVIDERS[provider].key}=your key</code> in the file <code className="font-mono">.env.local</code> works, too.</li>}
    </motion.ol>
  )
}

/** The key stays in this browser, and only if it works. */
function KeyField({ provider, onConnected }: Parameters<typeof Steps>[0]) {
  const [key, setKey] = useState('')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')

  async function save(event: SubmitEvent) {
    event.preventDefault()
    if (!/^[\x21-\x7e]{10,300}$/.test(key.trim())) return setProblem('This does not look like a key. Copy all of it, without spaces.')
    setBusy(true)
    setProblem('')
    saveKey(provider, key.trim())
    const result = await connection(provider)
    setBusy(false)
    if (result === 'ready') {
      switchTo(provider)
      onConnected?.(provider)
    } else {
      disconnect(provider)
      setProblem(result.message)
    }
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

type ServicesProps = { /** Shows at once how to connect this one. */ first?: Provider; /** Their keys do not work. */ broken?: Provider[]; onConnected?: (provider: Provider) => void; onSwitch?: () => void }

/** Every AI in one list: the one in use, the others that you can switch to, and how to connect one more. */
export function Services({ first, broken = [], onConnected, onSwitch }: ServicesProps) {
  const { services } = useAccount()
  const [open, setOpen] = useState(first)
  function change(provider: Provider) {
    switchTo(provider)
    onSwitch?.()
  }
  return (
    <ul className="divide-y-[1.5px] divide-line border-y-[1.5px] border-line text-sm leading-relaxed">
      {providers.map((p) => services.includes(p) && !broken.includes(p) ? (
        <li key={p} className="flex min-h-12.5 flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2">
          <span className="text-base font-bold">{nameOf(p)}</span>
          <span className="flex items-center gap-3">
            {p === services[0]
              ? <span className="flex items-center gap-1.5 font-bold"><Tick className="size-4 text-pass" />In use</span>
              : <button className="btn px-3 py-1" onClick={() => change(p)}>Switch<span className="sr-only"> to {nameOf(p)}</span></button>}
            {keyOf(p) ? <button className="underline hover:text-accent" onClick={() => disconnect(p)}>Disconnect<span className="sr-only"> {nameOf(p)}</span></button> : <code className="font-mono">.env.local</code>}
          </span>
        </li>
      ) : (
        <li key={p}>
          <button aria-expanded={p === open} aria-disabled={p === open} onClick={() => setOpen(p)} className="flex w-full items-baseline gap-3 py-3 text-left aria-expanded:cursor-default not-aria-expanded:hover:text-accent">
            <span className="mr-auto flex flex-wrap items-baseline gap-x-2 text-base font-bold">{nameOf(p)}{RECOMMENDED.includes(p) && <span className="rounded-full bg-ink px-2 text-xs leading-5 text-canvas">Recommended</span>}</span>
            <span className="shrink-0 text-right text-muted max-[24rem]:shrink">{KEYS[p].cost}</span>
            <span aria-hidden className="w-2 text-faint">{p !== open && '+'}</span>
          </button>
          {p === open && <div className="pt-1 pb-4"><Steps provider={p} onConnected={onConnected} /></div>}
        </li>
      ))}
    </ul>
  )
}

/** The owner says why this site asks for an AI of your own, and what happens to the key. Every word is true today, so change it together with the code and `/privacy`. */
export const Why = () => (
  <div data-note="yellow" className="note max-w-prose space-y-2 text-sm leading-relaxed">
    <p>Hi, I am Shivam. I built this for my own interview preparation, so you and I are in the same boat. It is free for you, and I want it to stay free.</p>
    <p>But every answer of an AI costs money, and I cannot pay for all of us. That is the only reason why I ask for your own.</p>
    <p><b>Your key stays in this browser.</b> I never see it, I do not store it, and I do not use it. It is for you only. Your questions go straight to the AI, not through my server. You do not have to believe me: the Network tab shows it.</p>
    <p>I am rooting for you.</p>
    <p className="hand text-2xl leading-none text-accent">Shivam</p>
  </div>
)

type ConnectProps = { problem: string; /** The one that the problem is about. */ provider?: Provider; broken?: Provider[]; /** You have just chosen it, so the others are not offered. */ only?: boolean; onRetry: () => void }

/** What to do before an AI can answer: connect one of your own, sign in for the free one of this site, or switch to another one that you have. */
export function Connect({ problem, provider = providers[0]!, broken = [], only, onRetry }: ConnectProps) {
  const { logins, person, services, free, call } = useAccount()
  const [connected, setConnected] = useState<Provider>()
  const [signing, setSigning] = useState(false)
  const others = services.some((p) => !broken.includes(p))
  // Who can have something for free sees all services first, and none of them open.
  const gift = !others && !person && !!logins.length && !!free
  const note = (title: string, content: ReactNode) => (
    <section data-note="green" className="note max-w-prose text-sm leading-relaxed">
      <h2 className="title mb-1 text-xl">{title}</h2>
      {content}
    </section>
  )
  if (connected) return note(`${nameOf(connected)} is connected`, <button className="btn-primary mt-3 self-start" onClick={() => { setConnected(undefined); onRetry() }}>Go on</button>)
  if (signing) return note('Sign in', <><div className="mt-2"><SignIn /></div><button className="mt-4 self-start font-semibold underline" onClick={() => setSigning(false)}>Connect your own AI instead</button></>)
  return note(gift ? 'Two ways to start' : only ? `Connect ${nameOf(provider)}` : others ? 'Who answers?' : 'Connect your AI', (
    <>
      {gift ? (
        <>
          <p className="mt-2"><b>On the house.</b> Sign in, and this site pays for {free} short answers a day{call === 'free' && ', and for one short interview'}.</p>
          <button className="btn-primary mt-3 self-start" onClick={() => setSigning(true)}>Sign in</button>
          <p className="mt-6"><b>With your own AI.</b> As much as you like, and without an account here.</p>
        </>
      ) : <p role="alert" className="mb-4 text-pretty text-muted">{problem}</p>}
      {!others && (
        <>
          <div className="my-4"><Why /></div>
          <p className="mb-3"><b>All the ways.</b> One of them is enough. You can connect more, and switch at any time.</p>
        </>
      )}
      {only ? <Steps provider={provider} onConnected={setConnected} /> : <Services first={gift || (others && !broken.length) ? undefined : provider} broken={broken} onConnected={setConnected} onSwitch={onRetry} />}
      {atHome && <button className="btn mt-4 self-start" onClick={onRetry}>Check again</button>}
    </>
  ))
}
