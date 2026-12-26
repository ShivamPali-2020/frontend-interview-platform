import { useState, type ReactNode, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import { askForCode, atHome, comeIn, enterCode, signIn, signInForTesting, useAccount, type Service } from '@/lib/account'
import { api } from '@/lib/api'
import { enter, savePassword } from '@/lib/password'
import { usernameFrom } from '@/lib/username'
import { CodeField, DIGITS } from './CodeField'
import { PasswordField } from './PasswordField'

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

/** Why somebody wants a code. All three begin the same way, because a code proves whose address it is. */
const WHY = {
  new: ['Create an account', 'First, we send a code to your email address, so that nobody else can take it.'],
  forgot: ['Choose a new password', 'We send a code to your email address. With it, you can choose a new one.'],
  code: ['Sign in with a code', 'We send it to your email address, and you need no password.'],
} as const

/** The ways to sign in on this site. You come back to the page where you are. */
export function SignIn() {
  const { logins } = useAccount()
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const [why, setWhy] = useState<keyof typeof WHY>('code')
  /** The address that a code went to. */
  const [sent, setSent] = useState('')
  const [step, setStep] = useState<'ways' | 'email' | 'code' | 'you' | 'password'>('ways')

  function turnTo(next: typeof step) {
    setProblem('')
    setStep(next)
  }
  /** Whoever leaves this page stays busy, so that nobody clicks twice. */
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
  const submit = (action: (value: (name: string) => string) => Promise<unknown>, next?: typeof step) => (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    void go(() => action((name) => String(data.get(name))), next)
  }
  const wrong = problem && <p role="alert" className="font-semibold text-fail">{problem}</p>
  const link = 'font-semibold underline hover:text-accent'
  const column = 'max-w-80 space-y-3 text-sm'

  if (step === 'email') {
    const [title, text] = WHY[why]
    return (
      <form key={why} className={column} onSubmit={submit(async (value) => { await askForCode(value('email')); setSent(value('email').trim()) }, 'code')}>
        <div><h3 className="text-base font-bold">{title}</h3><p>{text}</p></div>
        <div><label className="mb-1 block font-bold" htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="email" autoFocus required maxLength={254} placeholder="you@example.com" defaultValue={sent} className="field w-full text-base" /></div>
        {wrong}
        <div className="flex items-center gap-4"><button className="btn-primary" disabled={busy}>Send me a code</button><button type="button" className={link} onClick={() => turnTo('ways')}>Back</button></div>
      </form>
    )
  }
  if (step === 'code') return <Code email={sent} onBack={() => turnTo('ways')} onIn={(known) => (!known ? turnTo('you') : why === 'forgot' ? turnTo('password') : comeIn())} />
  if (step === 'you') return <You email={sent} withPassword={why !== 'code'} />
  if (step === 'password') {
    return (
      <form className={column} onSubmit={submit((value) => savePassword(value('password')).then(comeIn))}>
        <p className="text-base font-bold">You are in. Now your new password:</p>
        <input hidden autoComplete="username" value={sent} readOnly />
        <PasswordField label="New password" fresh />
        {wrong}
        <div className="flex items-center gap-4"><button className="btn-primary" disabled={busy}>Save it</button><button type="button" className={link} onClick={comeIn}>Not now</button></div>
      </form>
    )
  }
  const services = (Object.keys(SERVICES) as Service[]).filter((service) => logins.includes(service))
  return (
    <div className="space-y-3 text-sm">
      {services.length > 0 && <div className="flex flex-wrap gap-2">{services.map((service) => <button key={service} className="btn py-2" disabled={busy} onClick={() => go(() => signIn(service))}>{SERVICES[service].mark} Sign in with {SERVICES[service].name}</button>)}</div>}
      {logins.includes('email') && (
        <form className="max-w-80 space-y-3 pt-1" onSubmit={submit((value) => enter(value('login'), value('password')).then(comeIn))}>
          <div><label className="mb-1 block font-bold" htmlFor="login">{services.length ? 'Or with your username or email' : 'Username or email'}</label><input id="login" name="login" autoComplete="username" autoCapitalize="none" spellCheck={false} required maxLength={254} className="field w-full text-base" /></div>
          <PasswordField />
          {wrong}
          <button className="btn-primary" disabled={busy}>Sign in</button>
          <p className="flex flex-wrap gap-x-4 gap-y-1.5">
            {([['new', 'Create an account'], ['forgot', 'Forgot your password?'], ['code', 'Get a code instead']] as const).map(([why, text]) => <button key={why} type="button" className={link} onClick={() => { setWhy(why); turnTo('email') }}>{text}</button>)}
          </p>
        </form>
      )}
      {logins.includes('test') && (
        <form className="flex flex-wrap items-center gap-2" onSubmit={submit((value) => signInForTesting(value('name').trim()))}>
          <input name="name" aria-label="A name for testing" placeholder="Any name" required maxLength={30} className="field w-36" />
          <button className="btn py-2" disabled={busy}>Sign in for testing</button>
          <span className="text-muted">Only on your own computer</span>
        </form>
      )}
      {!logins.includes('email') && wrong}
      <p className="max-w-prose text-muted">The same email address opens the same account, whichever way you choose. The site keeps your name, picture and email address, and your progress. <Link to="/privacy" className="font-semibold underline">What exactly?</Link></p>
    </div>
  )
}

/** Somebody new. The username follows the name until they change it themselves. */
function You({ email, withPassword }: { email: string; withPassword: boolean }) {
  const [name, setName] = useState('')
  const [own, setOwn] = useState<string>()
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const username = own ?? usernameFrom(name)

  async function save(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const password = String(new FormData(event.currentTarget).get('password'))
    setBusy(true)
    setProblem('')
    try {
      // The username first, because it can be taken. The name last, because then the account is complete.
      if (withPassword) {
        await api('PUT', '/me/username', { username })
        await savePassword(password)
      }
      await api('PUT', '/me', { name })
      comeIn()
    } catch (error) {
      setProblem((error as Error).message)
      setBusy(false)
    }
  }
  return (
    <form className="max-w-80 space-y-3 text-sm" onSubmit={save}>
      <p className="text-base font-bold">You are in! Who are you?</p>
      <div><label className="mb-1 block font-bold" htmlFor="new-name">Name</label><input id="new-name" autoComplete="name" autoFocus required maxLength={60} placeholder="What should we call you?" value={name} onChange={(e) => setName(e.target.value)} className="field w-full text-base" /></div>
      {withPassword && (
        <>
          <UsernameField value={username} onChange={setOwn} />
          <input hidden autoComplete="username" value={email} readOnly />
          <PasswordField label="Choose a password" fresh />
        </>
      )}
      {problem && <p role="alert" className="font-semibold text-fail">{problem}</p>}
      <button className="btn-primary" disabled={busy}>That is me</button>
    </form>
  )
}

/** Only what a username can have gets into this field. */
export const UsernameField = ({ value, onChange, rule = 'Your partners see it. You can change it once.' }: { value: string; onChange: (value: string) => void; rule?: string }) => (
  <div>
    <label className="mb-1 block font-bold" htmlFor="username">Username</label>
    <div className="relative"><span aria-hidden className="absolute inset-y-0 left-3 grid place-items-center text-base text-muted">@</span><input id="username" autoComplete="off" autoCapitalize="none" spellCheck={false} required minLength={3} maxLength={20} aria-describedby="username-rule" value={value} onChange={(e) => onChange(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))} className="field w-full pl-8 text-base" /></div>
    <p id="username-rule" className="mt-1 text-muted">{rule}</p>
  </div>
)

/** The code is on its way. The last digit sends it by itself. */
export function Code({ email, onBack, onIn }: { email: string; onBack: () => void; onIn: (known: boolean) => void }) {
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
