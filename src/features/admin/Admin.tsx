import { useEffect } from 'react'
import { Navigate, useParams } from 'react-router'
import { Tabs } from '@/design/Tabs'
import { refresh, useAccount } from '@/lib/account'
import { Figures } from './Figures'
import { Letters } from './Letters'
import { People } from './People'
import { Site } from './Site'

/** The front desk: who comes, what they need, and what the team can do about it. The server checks every request again, so this page decides nothing. */
export default function Admin() {
  const { staff, person, waiting } = useAccount()
  const { tab = '' } = useParams()
  useEffect(() => void refresh(), [tab])
  const tabs = [
    { slug: '', title: 'Numbers', Page: Figures },
    { slug: 'messages', title: waiting ? `Messages (${waiting})` : 'Messages', Page: Letters },
    ...(staff === 'member' ? [] : [{ slug: 'people', title: 'People', Page: People }]),
    { slug: 'site', title: 'The site', Page: Site },
  ]
  const open = tabs.find(({ slug }) => slug === tab)
  if (!open) return <Navigate to="/admin" replace />
  const hour = new Date().getHours()
  return (
    <div className="mx-auto max-w-6xl px-5 pt-8 pb-20">
      <h1 className="title text-6xl leading-none sm:text-8xl">Front desk</h1>
      <p className="hand mt-4 text-2xl text-accent">Good {hour < 5 || hour > 17 ? 'evening' : hour < 12 ? 'morning' : 'afternoon'}, {person?.name.split(' ')[0]}. {staff === 'member' ? 'You are in the team.' : staff === 'admin' ? 'You are an admin.' : 'This is your gym.'}</p>
      <Tabs label="Front desk" open={`/admin${tab && `/${tab}`}`} tabs={tabs.map(({ slug, title }) => ({ to: `/admin${slug && `/${slug}`}`, title }))} />
      <div className="mt-8"><open.Page /></div>
    </div>
  )
}
