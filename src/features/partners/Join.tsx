import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { CURSORS, Pointer } from '@/design/board'
import { Avatar } from '@/features/account/Avatar'
import { SignIn } from '@/features/account/SignIn'
import { refresh, useAccount } from '@/lib/account'
import { api, type Person } from '@/lib/api'
import { firstName } from './friend'

/** Where the link of an invitation leads. */
export default function Join() {
  const { token } = useParams()
  const navigate = useNavigate()
  const { person, logins } = useAccount()
  const [friend, setFriend] = useState<Person>()
  const [problem, setProblem] = useState('')
  useEffect(() => {
    api<Person>('GET', `/partners/invites/${token}`).then(setFriend, (error: Error) => setProblem(error.message))
  }, [token])

  async function accept() {
    try {
      await api('POST', `/partners/invites/${token}`)
      await refresh()
      navigate('/profile#partners')
    } catch (error) {
      setProblem((error as Error).message)
    }
  }

  if (problem) {
    return (
      <div className="mx-auto max-w-xl px-5 py-20">
        <h1 className="title text-4xl">This invitation does not work</h1>
        <p role="alert" className="mt-3 text-muted">{problem}</p>
        <Link to="/" className="btn-primary mt-6">Go to the board</Link>
      </div>
    )
  }
  if (!friend) return null
  const name = firstName(friend)
  return (
    <div className="mx-auto grid max-w-3xl gap-10 px-5 py-16 md:grid-cols-[auto_minmax(0,1fr)]">
      <div className="relative w-fit"><Avatar person={friend} className="size-28 text-5xl" /><span className="absolute top-24 left-8"><Pointer name={name} colour={CURSORS.Friend} /></span></div>
      <div>
        <h1 className="title text-5xl leading-tight">{name} wants to practise with you</h1>
        <p className="mt-4 text-lg text-muted">Engineering Gym has real JavaScript, React and system design problems, chapters that teach first, and mock interviews. It is free.</p>
        <ul className="mt-5 mb-7 max-w-prose list-disc space-y-1.5 pl-5 marker:text-accent">
          <li>You see each other’s name, picture, days in a row and solved problems.</li>
          <li>After you have both solved a problem, you can compare your code.</li>
          <li>Your notes, answers, failed runs and interview reports stay private.</li>
        </ul>
        {person?.id === friend.id ? <p>This is your own invitation. Send the link to a friend.</p>
          : person ? <button className="btn-primary px-6 py-3 text-base" onClick={accept}>Practise together</button>
          : logins.length > 0 && <><p className="mb-3 font-bold">Sign in to accept</p><SignIn /></>}
      </div>
    </div>
  )
}
