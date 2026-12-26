import { useState, type ReactNode, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import { askForCode, atHome, comeIn, enterCode, signIn, signInForTesting, useAccount, type Service } from '@/lib/account'
import { api } from '@/lib/api'
import { CodeField, DIGITS } from './CodeField'

export const SERVICES: Record<Service, { name: string; mark: ReactNode }> = {
  google: {
    name: 'Google',
    mark: (
      <svg viewBox="0 0 24 24" aria-hidden className="size-5">
        <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.5 5.5 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z" />
        <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z" />
        <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8z" />
        <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z" />
      </svg>
    ),
  },
  github: {
    name: 'GitHub',
    mark: (
      <svg viewBox="0 0 24 24" aria-hidden className="size-5" fill="currentColor">
        <path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2 0 1.9 1.2 1.9 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8 0 3.2.9.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.5.4.9 1 .9 2.2v3.3c0 .3.1.7.8.6A12 12 0 0 0 12 .3" />
      </svg>
    ),
  },
}

/** The ways to sign in on this site. You come back to the page where you are. */
export function SignIn() {
  const { logins } = useAccount()
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  /** The address that a code went to. */
  const [sent, setSent] = useState('')
  const [step, setStep] = useState<'ways' | 'code' | 'name'>('ways')

  /** Whoever leaves for Google or GitHub stays busy, so that nobody clicks twice. */
  async function go(action: () => Promise<unknown>, next?: typeof step) {
    setBusy(true)
    setProblem('')
    try {
      await action()
      if (!next) return
      setStep(next)
    } catch (error) {
      setProblem((error as Error).message)
    }
    setBusy(false)
  }
  const submit = (action: (value: string) => Promise<unknown>, next?: typeof step) => (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = String(new FormData(event.currentTarget).get('value')).trim()
    void go(() => action(value), next)
  }
  const wrong = problem && <p role="alert" className="font-semibold text-fail">{problem}</p>

  if (step === 'code') return <Code email={sent} onBack={() => setStep('ways')} onIn={(known) => (known ? comeIn() : setStep('name'))} />
  if (step === 'name') {
    return (
      <form className="space-y-3 text-sm" onSubmit={submit((name) => api('PUT', '/me', { name }).then(comeIn))}>
        <label className="block text-base font-bold" htmlFor="new-name">You are in! What should we call you?</label>
        <div className="flex flex-wrap gap-2"><input id="new-name" name="value" autoComplete="name" autoFocus required maxLength={60} placeholder="Your name" className="field w-56 text-base" /><button className="btn-primary" disabled={busy}>That is me</button></div>
        {wrong}
      </form>
    )
  }
  return (
    <div className="space-y-3 text-sm">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(SERVICES) as Service[]).filter((service) => logins.includes(service)).map((service) => (
          <button key={service} className="btn py-2" disabled={busy} onClick={() => go(() => signIn(service))}>{SERVICES[service].mark} Sign in with {SERVICES[service].name}</button>
        ))}
      </div>
      {logins.includes('email') && (
        <form onSubmit={submit(async (email) => { await askForCode(email); setSent(email) }, 'code')}>
          <label className="mb-1.5 block font-bold" htmlFor="email">{logins.some((login) => login in SERVICES) ? 'Or with a code by email' : 'Sign in with a code by email'}</label>
          <div className="flex flex-wrap gap-2"><input id="email" name="value" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" defaultValue={sent} className="field w-56 max-w-full text-base" /><button className="btn" disabled={busy}>Send me a code</button></div>
        </form>
      )}
      {logins.includes('test') && (
        <form className="flex flex-wrap items-center gap-2" onSubmit={submit(signInForTesting)}>
          <input name="value" aria-label="A name for testing" placeholder="Any name" required maxLength={30} className="field w-36" />
          <button className="btn py-2" disabled={busy}>Sign in for testing</button>
          <span className="text-muted">Only on your own computer</span>
        </form>
      )}
      {wrong}
      <p className="text-muted">The same email address opens the same account, whichever way you choose. The site keeps your name, picture and email address, and your progress. <Link to="/privacy" className="font-semibold underline">What exactly?</Link></p>
    </div>
  )
}

/** The code is on its way. The last digit sends it by itself. */
function Code({ email, onBack, onIn }: { email: string; onBack: () => void; onIn: (known: boolean) => void }) {
  const [code, setCode] = useState('')
  const [state, setState] = useState<'busy' | 'wrong' | 'right'>()
  const [said, setSaid] = useState<ReactNode>(<>We sent a code to <b className="break-all">{email}</b>.</>)
  const [problem, setProblem] = useState('')

  async function type(next: string) {
    setCode(next)
    setState(undefined)
    if (next.length < DIGITS) return
    setProblem('')
    setState('busy')
    try {
      const known = await enterCode(email, next)
      setState('right')
      setTimeout(onIn, 700, known) // The bar goes up first.
    } catch (error) {
      setProblem((error as Error).message)
      setCode('')
      setState('wrong')
    }
  }
  async function again() {
    setProblem('')
    try {
      await askForCode(email)
      setSaid('A new code is on its way. The one before does not work any more.')
    } catch (error) {
      setProblem((error as Error).message)
    }
  }

  return (
    <div className="space-y-3 text-sm">
      <p role="status" className="text-base">{state === 'right' ? 'That is it!' : said}</p>
      <CodeField value={code} onChange={type} state={state} />
      {problem && <p role="alert" className="font-semibold text-fail">{problem}</p>}
      <p className="text-muted">
        {atHome ? 'On your own computer, no email is sent. The code stands in the terminal.' : 'Nothing there? It can take a minute, or it is in your spam folder.'}{' '}
        <button className="font-semibold underline" onClick={again}>Send a new code</button> or <button className="font-semibold underline" onClick={onBack}>take another way</button>.
      </p>
    </div>
  )
}
