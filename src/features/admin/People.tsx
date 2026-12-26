import { useEffect, useState } from 'react'
import { Avatar } from '@/features/account/Avatar'
import { summaryFrom } from '@/features/partners/friend'
import { useAccount } from '@/lib/account'
import { api, type Member, type Staff } from '@/lib/api'
import { daysOf } from '@/lib/summary'

const ROLES = { student: 'Student', member: 'Team member', admin: 'Admin' }
const MEANING = { student: 'uses the site, like everybody', member: 'sees the numbers, answers messages, writes news', admin: 'can do everything, except change the owner' }

/** Everybody with an account. Only admins get here. */
export function People() {
  const { person: me } = useAccount()
  const [search, setSearch] = useState('')
  const [people, setPeople] = useState<Member[]>()
  const [said, setSaid] = useState<{ text: string; bad?: boolean }>()
  const load = (search: string) => api<Member[]>('GET', `/desk/people?search=${encodeURIComponent(search)}`).then(setPeople).catch((error: Error) => setSaid({ text: error.message, bad: true }))
  // Not after every letter.
  useEffect(() => {
    const timer = setTimeout(() => void load(search), search ? 250 : 0)
    return () => clearTimeout(timer)
  }, [search])

  async function act(text: string, method: string, path: string, body?: object) {
    try {
      await api(method, `/desk/people/${path}`, body)
      setSaid({ text })
    } catch (error) {
      setSaid({ text: (error as Error).message, bad: true })
    }
    await load(search)
  }

  return (
    <>
      <div className="grid gap-x-10 gap-y-5 md:grid-cols-[minmax(0,20rem)_1fr]">
        <input type="search" aria-label="Search for a name or an email address" placeholder="Name or email address" className="field self-start rounded-full! px-4" value={search} onChange={(e) => setSearch(e.target.value)} />
        <ul className="flex flex-wrap gap-x-7 gap-y-1 text-sm">{Object.entries(ROLES).map(([role, title]) => <li key={role}><b>{title}</b> <span className="text-muted">{MEANING[role as keyof typeof MEANING]}</span></li>)}</ul>
      </div>
      <p role="status" className={`mt-4 min-h-6 font-semibold ${said?.bad ? 'text-fail' : 'text-pass'}`}>{said?.text}</p>
      {people && (people.length ? (
        <ul className="sheet mt-2 divide-y divide-line">
          {people.map((person) => <Line key={person.id} person={person} isMe={person.id === me?.id} act={act} />)}
        </ul>
      ) : <p className="hand mt-8 text-2xl text-muted">{search ? 'Nobody has this name.' : 'Nobody has an account yet.'}</p>)}
      {people?.length === 100 && <p className="mt-3 text-sm text-muted">These are the first 100. Search for a name to find the others.</p>}
    </>
  )
}

const since = (date: string | null) => (date ? new Date(date).toLocaleDateString('en', { dateStyle: 'medium' }) : 'never')

function Line({ person, isMe, act }: { person: Member; isMe: boolean; act: (text: string, method: string, path: string, body?: object) => Promise<void> }) {
  const { id, name, email, staff, seen, called } = person
  const summary = summaryFrom(person)
  const solved = Object.keys(summary.solved).length
  const days = daysOf(summary)
  const fixed = isMe || staff === 'owner'
  function give(role: keyof typeof ROLES) {
    const next: Staff | null = role === 'student' ? null : role
    if (role === 'admin' && !confirm(`Make ${name} an admin? Then they see all people with their email addresses, can remove accounts, and can give roles to others.`)) return
    void act(`${name} is now ${role === 'admin' ? 'an admin' : `a ${ROLES[role].toLowerCase()}`}.`, 'PUT', id, { staff: next })
  }
  const remove = () => confirm(`Remove the account of ${name}? Their progress on the server, partners, messages and AI keys are gone at once, and nobody can bring them back. What is in their browser stays.`) && void act(`The account of ${name} is gone.`, 'DELETE', id)

  return (
    <li className="grid items-center gap-x-5 gap-y-3 px-4 py-3.5 text-sm sm:px-5 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_21.5rem]">
      <div className="flex min-w-0 items-center gap-3">
        <Avatar person={person} className="size-10 text-base" />
        <div className="min-w-0"><p className="truncate text-base font-bold">{name}{isMe && <span className="font-normal text-muted"> (you)</span>}</p><p className="truncate text-muted">{person.username && `@${person.username} · `}{email}</p></div>
      </div>
      <div>
        <p>{solved} solved{days > 0 && `, ${days} ${days === 1 ? 'day' : 'days'} in a row`}</p>
        <p className="text-muted">Since {since(person.since)}, last seen {since(seen)}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2 md:justify-end">
        {called === 1 && <button className="btn" title="They had their free interview. This gives them another one" onClick={() => void act(`${name} can have another free interview.`, 'POST', `${id}/call`)}>One more call</button>}
        {fixed ? <span className="hand px-3 text-xl text-accent">{staff === 'owner' ? 'Owner' : ROLES[(staff ?? 'student') as keyof typeof ROLES]}</span> : (
          <>
            <select aria-label={`Role of ${name}`} className="field rounded-full! py-1.5 font-semibold" value={staff ?? 'student'} onChange={(e) => give(e.target.value as keyof typeof ROLES)}>
              {Object.entries(ROLES).map(([role, title]) => <option key={role} value={role}>{title}</option>)}
            </select>
            <button className="px-1.5 underline hover:text-fail" onClick={remove}>Remove</button>
          </>
        )}
      </div>
    </li>
  )
}
