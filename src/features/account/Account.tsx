import { useState, type SubmitEvent } from 'react'
import { refresh, useAccount } from '@/lib/account'
import { api, type Person } from '@/lib/api'
import { deleteAccount, leave, settle, useSync } from '@/lib/sync'
import { Avatar } from './Avatar'
import { SignIn } from './SignIn'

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
  const [open, setOpen] = useState<'name' | 'leave'>()
  const [failed, setFailed] = useState('')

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
            <input name="name" aria-label="Your name" required maxLength={60} autoFocus defaultValue={person.name} className="field py-1" />
            <button className="btn-primary">Save</button>
          </form>
        ) : (
          <p className="flex items-baseline gap-3"><span className="title text-xl">{person.name}</span><button className="underline hover:text-accent" onClick={() => setOpen('name')}>Rename</button></p>
        )}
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
    </section>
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
