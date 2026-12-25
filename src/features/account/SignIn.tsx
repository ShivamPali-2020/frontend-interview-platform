import { useState, type SubmitEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import { signIn, useAccount } from '@/lib/account'
import type { Login } from '@/lib/api'

const SERVICES: Record<Exclude<Login, 'test'>, { name: string; mark: ReactNode }> = {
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
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')

  async function go(login: Login) {
    setBusy(true)
    setProblem('')
    try {
      await signIn(login, name)
    } catch (error) {
      setProblem((error as Error).message)
      setBusy(false)
    }
  }

  return (
    <div className="space-y-3 text-sm">
      <div className="flex flex-wrap gap-2">
        {logins.map((login) => login !== 'test' && (
          <button key={login} className="btn py-2" disabled={busy} onClick={() => go(login)}>{SERVICES[login].mark} Sign in with {SERVICES[login].name}</button>
        ))}
      </div>
      {logins.includes('test') && (
        <form
          className="flex flex-wrap items-center gap-2"
          onSubmit={(event: SubmitEvent) => {
            event.preventDefault()
            void go('test')
          }}
        >
          <input aria-label="A name for testing" placeholder="Any name" required maxLength={30} className="field w-36" value={name} onChange={(e) => setName(e.target.value)} />
          <button className="btn py-2" disabled={busy}>Sign in for testing</button>
          <span className="text-muted">Only on your own computer</span>
        </form>
      )}
      {problem && <p role="alert" className="text-fail">{problem}</p>}
      <p className="text-muted">The site keeps your name, picture and email address, and your progress. <Link to="/privacy" className="font-semibold underline">What exactly?</Link></p>
    </div>
  )
}
