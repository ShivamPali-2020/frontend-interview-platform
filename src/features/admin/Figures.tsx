import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Frame, Note, tiltOf } from '@/design/board'
import { Icon } from '@/design/Icon'
import { Pills } from '@/design/Pills'
import { useAccount } from '@/lib/account'
import { api, type Numbers } from '@/lib/api'
import { Bars, Columns } from './chart'
import { Floor } from './Floor'
import { adviceOf, countryName, dayName, hourName, listOf, OTHERS, shortList, siteName, struggles, visitsOf } from './numbers'

const TIMES = [7, 30, 90] as const
type Length = (typeof TIMES)[number]

/** How many people come, where they go, and what to do about it. Nobody in here has a name. */
export function Figures() {
  const [length, setLength] = useState<Length>(7)
  const [shown, setShown] = useState<{ length: Length; numbers: Numbers }>()
  const [problem, setProblem] = useState('')
  useEffect(() => {
    let old = false
    api<Numbers>('GET', `/desk/numbers?days=${length}`).then((numbers) => old || (setShown({ length, numbers }), setProblem('')), (error: Error) => old || setProblem(error.message))
    return () => void (old = true)
  }, [length])

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Pills label="Time" options={TIMES} value={length} onChange={setLength} show={(days) => `${days} days`} />
        {problem && <p role="alert" className="text-fail">{problem}</p>}
      </div>
      {/* The old numbers stay until the new ones are here. */}
      {shown && <div className={`transition-opacity ${shown.length === length ? '' : 'opacity-50'}`}><Everything {...shown} /></div>}
    </>
  )
}

function Everything({ numbers, length }: { numbers: Numbers; length: Length }) {
  const { waiting = 0 } = useAccount()
  const { days, people, before, fresh } = visitsOf(numbers, length)
  const advice = adviceOf(numbers, length, waiting)
  const from = listOf(numbers, 'from')
  const visits = days.reduce((sum, day) => sum + day.fresh + day.back, 0)
  const direct = visits - from.reduce((sum, { count }) => sum + count, 0)
  const hours = listOf(numbers, 'hour')
  const perHour = Array.from({ length: 24 }, (_, hour) => hours.find(({ name }) => Number(name) === hour)?.count ?? 0)
  const busiest = Math.max(...perHour)
  const devices = listOf(numbers, 'device')
  const phones = devices.find(({ name }) => name === 'phone')?.count ?? 0
  const allDevices = devices.reduce((sum, { count }) => sum + count, 0)
  const errors = numbers.names.filter(({ kind }) => kind === 'error')
  const hard = struggles(numbers).slice(0, 5)
  const every = { 7: 1, 30: 5, 90: 15 }[length]

  return (
    <>
      <section className="mt-6 grid grid-cols-1 items-end gap-x-12 gap-y-8 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <div className="self-center">
          <p className="text-8xl leading-none font-extrabold tracking-tight">{people.toLocaleString('en')}</p>
          <p className="mt-2 text-lg font-semibold">{people === 1 ? 'person' : 'different people'} in {length} days</p>
          <Change now={people} before={before} length={length} />
          <p className="mt-3 text-muted">{people ? <>{fresh} came for the first time, and {people - fresh} came back.</> : 'Send the site to a friend, and the first person stands here.'}</p>
        </div>
        <Columns
          label={`Visitors on each of the last ${length} days`}
          series={[{ name: 'came back', bar: 'bg-back' }, { name: 'for the first time', bar: 'bg-fresh' }]}
          columns={days.map(({ day, fresh, back }, i) => ({ name: i === length - 1 ? 'Today, so far' : dayName(day, true), tick: i === length - 1 ? 'today' : (length - 1 - i) % every === 0 ? dayName(day) : undefined, parts: [back, fresh] }))}
        />
      </section>

      {advice.length > 0 && (
        <section aria-label="What I would do next" className="mt-14">
          <h2 className="hand mb-3 text-2xl text-accent">What I would do next</h2>
          <ul className="grid gap-5 md:grid-cols-3">
            {advice.map(({ text, to, go, colour }, i) => (
              <li key={text}>
                <Note to={to} colour={colour} index={i} tilt={tiltOf(text)} className="h-full"><span className="leading-snug font-medium">{text}</span>{go && <span className="mt-auto pt-3 text-sm font-bold underline">{go}</span>}</Note>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Frame name="Who trains where" className="mt-16"><Floor numbers={numbers} /></Frame>

      <div className="mt-14 grid grid-cols-1 gap-x-8 gap-y-14 lg:grid-cols-2">
        <Frame name="When they come">
          {busiest ? <Columns className="h-60" label="Visits by hour, on the clock of the visitor" series={[{ name: 'visits', bar: 'bg-back' }]} quiet={({ parts }) => parts[0]! < busiest} columns={perHour.map((count, hour) => ({ name: hourName(hour), tick: hour % 6 === 0 || hour === 23 ? hourName(hour) : undefined, parts: [count] }))} /> : <Nothing>The hours at which people open the site, on their own clock.</Nothing>}
        </Frame>
        <Frame name="How they find us">
          {visits ? <Bars rows={[...shortList(from, siteName), ...(direct > 0 ? [{ name: 'Typed it, or came from an app', count: direct }] : [])].toSorted((a, b) => Number(a.name === OTHERS) - Number(b.name === OTHERS) || b.count - a.count)} /> : <Nothing>The websites that lead people here.</Nothing>}
        </Frame>
        <Frame name="Where they give up">
          {hard.length ? (
            <>
              <p className="mb-4 text-sm text-muted">People with an account, since the beginning: how many of those who finished with it revealed the solution</p>
              <Bars bar="bg-fresh" of={100} rows={hard.map(({ card, gaveUp, all }) => ({ name: card.slug, count: (gaveUp / all) * 100 }))} show={({ name }) => { const { card } = hard.find(({ card }) => card.slug === name)!; return <Link to={card.path} className="font-semibold hover:text-accent hover:underline">{card.title}</Link> }} say={({ name }) => { const { gaveUp, all } = hard.find(({ card }) => card.slug === name)!; return `${gaveUp} of ${all}` }} />
            </>
          ) : <Nothing>When at least three people with an account have finished with the same exercise, and somebody revealed it, it stands here.</Nothing>}
        </Frame>
        <Frame name="Interviews"><Interviews numbers={numbers} length={length} /></Frame>
        <Frame name="Accounts">
          <dl className="grid grid-cols-3 gap-4">
            <Figure value={numbers.people.total} name="in total" />
            <Figure value={numbers.people.fresh} name={`new in ${length} days`} />
            <Figure value={numbers.people.active} name="practised in this time" />
          </dl>
          {allDevices > 0 && (
            <div className="mt-7">
              <span role="img" aria-label={`${phones} visits on a phone, ${allDevices - phones} on a computer`} className="flex h-2 gap-0.5 overflow-hidden rounded-full">
                {phones > 0 && <i className="bg-fresh" style={{ flexGrow: phones }} />}{allDevices > phones && <i className="bg-back" style={{ flexGrow: allDevices - phones }} />}
              </span>
              <p className="mt-2 flex justify-between text-sm"><span><i aria-hidden className="mr-2 inline-block size-3 rounded-[3px] bg-fresh align-[-1px]" />{Math.round((phones / allDevices) * 100)}% on a phone</span><span><i aria-hidden className="mr-2 inline-block size-3 rounded-[3px] bg-back align-[-1px]" />{100 - Math.round((phones / allDevices) * 100)}% on a computer</span></p>
            </div>
          )}
        </Frame>
        <Frame name="From which countries">
          {listOf(numbers, 'country').length ? <Bars rows={shortList(listOf(numbers, 'country'), countryName)} /> : <Nothing>Online, Cloudflare says from which country a visit comes. Only the sum is kept.</Nothing>}
        </Frame>
        <Frame name="What broke" className="lg:col-span-2">
          {errors.length ? (
            <ul className="divide-y divide-line text-sm">
              {errors.slice(0, 8).map(({ name, count, last }) => {
                const [page = '', ...message] = name.split(' ')
                return <li key={name} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-2.5"><span className="font-bold text-fail tabular-nums">{count}×</span><Link to={page} className="font-semibold underline hover:text-accent">{page}</Link><code className="min-w-0 flex-1 basis-72 font-mono text-[0.82rem] break-words">{message.join(' ')}</code><span className="text-muted">last on {dayName(last)}</span></li>
              })}
            </ul>
          ) : <Nothing>Nothing on our pages broke in this time.</Nothing>}
        </Frame>
      </div>
      <p className="mt-10 max-w-prose text-sm text-muted">Nobody is followed here. A browser says once a day that it was there, and how many days ago the last time was, so somebody with two browsers counts twice. You and your team do not count. A day begins at midnight in UTC, which is 5:30 in India.</p>
    </>
  )
}

const Nothing = ({ children }: { children: ReactNode }) => <p className="text-muted">{children}</p>
const Figure = ({ value, name }: { value: number; name: string }) => <div className="flex flex-col-reverse justify-end"><dt className="text-sm leading-snug text-muted">{name}</dt><dd className="text-4xl font-extrabold tracking-tight">{value.toLocaleString('en')}</dd></div>

function Change({ now, before, length }: { now: number; before: number; length: Length }) {
  const more = now - before
  if (!before) return null
  return <p className={`mt-1 font-semibold ${more < 0 ? 'text-fail' : 'text-pass'}`}>{more === 0 ? 'As many as' : `${more > 0 ? '▲' : '▼'} ${Math.abs(more).toLocaleString('en')} ${more > 0 ? 'more' : 'fewer'} than`} in the {length} days before</p>
}

/** The free interviews of today as telephones, and how the finished ones went. */
function Interviews({ numbers: { calls, interviews, fullDays }, length }: { numbers: Numbers; length: Length }) {
  const topics = Object.entries(Object.groupBy(interviews, ({ topic }) => topic)).map(([topic, rows]) => ({ topic, all: rows!.reduce((sum, { count }) => sum + count, 0), passed: rows!.filter(({ verdict }) => /pass/i.test(verdict ?? '')).reduce((sum, { count }) => sum + count, 0) }))
  return (
    <>
      <p><b className="text-lg">{calls.today} of {calls.limit}</b> free interviews taken today</p>
      <ul aria-hidden className="mt-2 flex flex-wrap gap-1.5">
        {Array.from({ length: Math.min(calls.limit, 40) }, (_, i) => <li key={i} className={`grid size-7 place-items-center rounded-full border-[1.5px] ${i < calls.today ? 'border-pass bg-pass text-canvas' : 'border-line text-faint'}`}><Icon name="phone" className="size-4" /></li>)}
      </ul>
      {fullDays > 0 && <p className="mt-3 text-sm font-semibold">All of them were taken on {fullDays === 1 ? 'one day' : `${fullDays} days`}.</p>}
      <h3 className="mt-6 mb-3 text-sm text-muted">{topics.length ? `Finished in ${length} days, by people with an account` : 'Finished interviews of people with an account will stand here.'}</h3>
      <Bars rows={topics.map(({ topic, all }) => ({ name: topic, count: all })).toSorted((a, b) => b.count - a.count).slice(0, 5)} say={({ name, count }) => `${count}, ${topics.find(({ topic }) => topic === name)!.passed} passed`} />
    </>
  )
}
