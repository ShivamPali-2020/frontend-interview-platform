import { useEffect, useState, type SubmitEvent } from 'react'
import { Tick } from '@/design/board'
import { Icon } from '@/design/Icon'
import { askForCode, connect, refresh, useAccount, type Service } from '@/lib/account'
import { api, ApiError, NAMELESS, type Person, type Ways as Known } from '@/lib/api'
import { savePassword } from '@/lib/password'
import { deleteAccount, leave, settle, useSync } from '@/lib/sync'
import { Avatar } from './Avatar'
import { PasswordField } from './PasswordField'
import { Code, SERVICES, SignIn, UsernameField } from './SignIn'

/** Who you are on this site, and whether your progress is safe there. */
export function Account() {
  const { logins, person } = useAccount()
  const { stranger } = useSync()
  if (person) return stranger ? <Stranger person={person} /> : <Member person={person} />
  if (!logins.length) return null
  return (
    <section data-note="violet" className="note mt-10 max-w-2xl">
      <h2 className="title text-2xl">Take your board with you</h2>
      <p className="mt-1 mb-4 max-w-prose">Sign in, and your progress is on every device. You can practise with a partner, and connect an AI. Everything else works without it.</p>
      <SignIn />
    </section>
  )
}

function Member({ person }: { person: Person }) {
  const { busy, at, problem } = useSync()
  // Who came with a code, and left before they told their name.
  const nameless = person.name === NAMELESS
  const [open, setOpen] = useState<'name' | 'username' | 'leave' | undefined>(nameless ? 'name' : undefined)
  const [failed, setFailed] = useState('')
  const [known, setKnown] = useState<Known>()
  const load = () => api<Known>('GET', '/me/ways').then(setKnown, () => {})
  useEffect(() => void load(), [])

  async function rename(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    await api('PUT', '/me', { name: new FormData(event.currentTarget).get('name') })
    await refresh()
    setOpen(undefined)
  }

  return (
    <section aria-label="Your account" className="sheet mt-10 flex flex-wrap items-center gap-x-4 gap-y-3 p-5 text-sm">
      <Avatar person={person} className="size-12 text-xl" />
      <div className="mr-auto">
        {open === 'name' ? (
          <form className="flex gap-2" onSubmit={rename}>
            <input name="name" aria-label="Your name" placeholder="What should we call you?" required maxLength={60} autoFocus={!nameless} defaultValue={nameless ? '' : person.name} className="field py-1" />
            <button className="btn-primary">Save</button>
          </form>
        ) : (
          <p className="flex items-baseline gap-3"><span className="title text-xl">{person.name}</span><button className="underline hover:text-accent" onClick={() => setOpen('name')}>Rename</button></p>
        )}
        {person.username && open !== 'username' && <p className="text-muted">@{person.username}{known && !known.renamed && <button className="ml-3 underline hover:text-accent" onClick={() => setOpen('username')}>Change</button>}</p>}
        <p role="status" className={problem ? 'text-fail' : 'text-muted'}>
          {problem ?? (busy || !at ? 'Saving your progress' : `Everything is saved, ${new Date(at).toLocaleTimeString(undefined, { timeStyle: 'short' })}`)}
        </p>
      </div>
      <button className="btn" aria-expanded={open === 'leave'} onClick={() => setOpen(open === 'leave' ? undefined : 'leave')}>Sign out</button>
      {open === 'leave' && (
        <div className="w-full border-t-[1.5px] border-line pt-4">
          <p className="font-bold">Is this your own computer?</p>
          <p className="mt-1 mb-3 max-w-prose text-muted">Your progress is safe in your account. Your résumé and the conversations of your interviews are only in this browser, so they would be gone.</p>
          <div className="flex flex-wrap gap-2">
            <button className="btn-primary" onClick={() => void leave(false)}>Yes, keep everything here</button>
            <button className="btn" onClick={() => leave(true).catch((error: Error) => setFailed(error.message))}>No, remove it from here</button>
          </div>
          {failed && <p role="alert" className="mt-3 text-fail">{failed}</p>}
        </div>
      )}
      {open === 'username' && <Rename old={person.username!} onDone={(changed) => { setOpen(undefined); if (changed) void Promise.all([refresh(), load()]) }} />}
      {known && <Ways known={known} onChange={load} />}
    </section>
  )
}

/** Another username. That works once, so it says so first. */
function Rename({ old, onDone }: { old: string; onDone: (changed: boolean) => void }) {
  const [username, setUsername] = useState(old)
  const [problem, setProblem] = useState('')
  return (
    <form data-note="yellow" className="note w-full max-w-md space-y-3 text-sm" onSubmit={(event) => { event.preventDefault(); void api('PUT', '/me/username', { username }).then(() => onDone(true), (error: Error) => setProblem(error.message)) }}>
      <p className="text-base font-bold">You can do this only once</p>
      <p>After that, your username stays as it is. Nobody else gets the old one, and you cannot sign in with it any more.</p>
      <UsernameField value={username} onChange={setUsername} rule="3 to 20 small letters and numbers. A - or _ may stand between them." />
      {problem && <p role="alert" className="font-semibold text-fail">{problem}</p>}
      <div className="flex items-center gap-4"><button className="btn-primary" disabled={username === old}>Change it for good</button><button type="button" className="underline" onClick={() => onDone(false)}>Keep @{old}</button></div>
    </form>
  )
}

/** Everything that opens this account. The address does it for every service that has confirmed it, and through a code. */
function Ways({ known, onChange }: { known: Known; onChange: () => void }) {
  const { logins } = useAccount()
  const [problem, setProblem] = useState('')
  const [choosing, setChoosing] = useState(false)
  const [said, setSaid] = useState('')
  const services = (Object.keys(SERVICES) as Service[]).filter((service) => logins.includes(service) || known.ways.includes(service))
  const ticked = 'flex items-center gap-2 rounded-full bg-raised py-1.5 pr-3 pl-3.5 font-semibold'
  return (
    <div className="w-full border-t-[1.5px] border-line pt-4">
      <h2 className="font-bold">Ways to sign in</h2>
      <p className="mt-0.5 text-muted">All of them open this account. Do you have another email address at one of them? Connect it, and you never end up with two accounts.</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {services.map((service) => {
          const { name, mark } = SERVICES[service]
          return (
            <li key={service}>
              {known.ways.includes(service) ? <span className={ticked}>{mark} {name} <Tick className="size-4 text-pass" /><span className="sr-only">is connected</span></span>
                : <button className="btn" onClick={() => void connect(service).catch((error: Error) => setProblem(error.message))}>{mark} Connect {name}</button>}
            </li>
          )
        })}
        {logins.includes('email') && (
          <li>{known.password ? <span className={ticked}>Password <Tick className="size-4 text-pass" /><button className="underline hover:text-accent" onClick={() => setChoosing(true)}>Change</button></span> : <button className="btn" onClick={() => setChoosing(true)}>Choose a password</button>}</li>
        )}
        <li className="max-w-full"><span className={ticked}><Icon name="mail" /> <span className="truncate">{logins.includes('email') && 'A code to '}{known.email}</span></span></li>
      </ul>
      {problem && <p role="alert" className="mt-3 text-fail">{problem}</p>}
      {choosing && <NewPassword email={known.email} onDone={(saved) => { setChoosing(false); if (!saved) return; setSaid(known.password ? 'Your new password works from now on. All other devices are signed out.' : 'From now on, you can also sign in with this password.'); onChange() }} />}
      <p role="status" className="mt-3 font-semibold text-pass empty:hidden">{!choosing && said}</p>
    </div>
  )
}

/** Who signed in a while ago proves with a code that it is still them. */
function NewPassword({ email, onDone }: { email: string; onDone: (saved: boolean) => void }) {
  const [password, setPassword] = useState('')
  const [asked, setAsked] = useState(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')

  async function save(password: string) {
    setPassword(password)
    setBusy(true)
    setProblem('')
    try {
      await savePassword(password).then(() => onDone(true)).catch(async (error: Error) => {
        if (!(error instanceof ApiError) || error.status !== 403) throw error
        await askForCode(email)
        setAsked(true)
      })
    } catch (error) {
      setProblem((error as Error).message)
      setAsked(false)
    }
    setBusy(false)
  }
  const wrong = problem && <p role="alert" className="font-semibold text-fail">{problem}</p>
  if (asked) return <div className="mt-4"><p className="mb-1 font-bold">First, we make sure that it is you</p><Code email={email} onBack={() => setAsked(false)} onIn={() => void save(password)} />{wrong}</div>
  return (
    <form className="mt-4 max-w-80 space-y-3" onSubmit={(event) => { event.preventDefault(); void save(String(new FormData(event.currentTarget).get('password'))) }}>
      <input hidden autoComplete="username" value={email} readOnly />
      <PasswordField label="New password" fresh />
      {wrong}
      <div className="flex items-center gap-4"><button className="btn-primary" disabled={busy}>Save it</button><button type="button" className="underline" onClick={() => onDone(false)}>Keep it as it is</button></div>
    </form>
  )
}

/** Somebody else signed in here before. Nothing moves until you decide. */
const Stranger = ({ person }: { person: Person }) => (
  <section role="alert" data-note="pink" className="note mt-10 max-w-2xl text-sm">
    <h2 className="title text-2xl">Whose board is this?</h2>
    <p className="mt-1 mb-4 max-w-prose">You are signed in as {person.name}, but this browser has the progress of another account. Until you decide, nothing is saved to yours.</p>
    <div className="flex flex-wrap gap-2">
      <button className="btn-primary" onClick={() => void settle('replace')}>Replace it with mine</button>
      <button className="btn" onClick={() => void settle('keep')}>It is mine, too. Add it</button>
      <button className="btn" onClick={() => void leave(false)}>Sign out</button>
    </div>
  </section>
)

/** The way out, at the very end of the profile. */
export function DeleteAccount() {
  const { person } = useAccount()
  const [problem, setProblem] = useState('')
  if (!person) return null
  const ask = () => confirm('Delete your account? Your progress on the server, your partners and your AI keys are gone at once. What is in this browser stays.')
  return (
    <p className="mt-4 text-right text-sm text-muted">
      <button className="underline hover:text-fail" onClick={() => ask() && void deleteAccount().catch((error: Error) => setProblem(error.message))}>Delete my account</button>
      {problem && <span role="alert" className="block text-fail">{problem}</span>}
    </p>
  )
}
