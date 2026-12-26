import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Frame, Selected, Tally } from '@/design/board'
import { CardNote } from '@/design/CardNote'
import { firstName } from '@/features/partners/friend'
import { DailyCall, useCalls } from '@/features/interview/Ring'
import { Trail } from '@/features/path/Trail'
import { useAccount } from '@/lib/account'
import { streak } from '@/lib/db'
import { kinds, tracks } from '@/lib/registry'
import { addRoles, useRoles } from '@/lib/roles'
import { timesOf } from '@/lib/summary'
import { today } from '@/lib/today'
import { useProgress, type Row } from '@/lib/useProgress'
import { Hero } from './Hero'
import { WarmUp, WARM_UP } from './WarmUp'
import { Welcome } from './Welcome'

/** Nobody does a whole system design in one day. */
const LONGEST = 45

/** Today: what to do now. The first visit gets a page of its own. */
export function Home() {
  const progress = useProgress()
  const roles = useRoles()
  const calls = useCalls()
  const { person, partners, challenges, asks } = useAccount()
  const [params, setParams] = useSearchParams()
  const train = params.get('train')
  // `/?train=backend` puts that plate on the bar, for example for a link in a group.
  useEffect(() => {
    if (train) void addRoles(train.split(/[\s,+]+/)).then(() => setParams({}, { replace: true }))
  }, [train])
  if (!progress || !roles || calls === undefined) return null

  const { rows, attempts, lessons, episodes, skipped } = progress
  const { ways, main, other, due } = today(rows, skipped, roles)
  // What your partners want you to solve.
  const wishes = challenges.filter((c) => c.receiver === person?.id).flatMap(({ sender, slug }) => {
    const [from, row] = [partners.find((p) => p.id === sender), rows.find((row) => row.slug === slug && !row.open)]
    return from && row ? [[`From ${firstName(from)}`, row] as const] : []
  }).slice(0, 2)
  const asking = asks.flatMap(({ name }) => name ?? [])
  const call = (
    <>
      {asking.length > 0 && <p className="mx-auto mt-3 max-w-6xl px-5"><Link to="/profile#partners" data-note="yellow" className="note inline-block py-2.5! text-sm"><b>{new Intl.ListFormat('en').format(asking.slice(0, 3))}</b> {asking.length > 1 ? 'want' : 'wants'} to practise with you. <span className="font-semibold underline">Answer</span></Link></p>}
      {calls && <div className="mt-3 mb-3"><DailyCall track={main?.track} /></div>}
    </>
  )
  if (![attempts, lessons, episodes, wishes].some((list) => list.length)) return <Welcome roles={roles} ways={ways} call={call} />

  const { task, next } = main ?? {}
  const scene = other && (other.task ?? other.next)
  const plan: (readonly [string, Row])[] = [...wishes, ...(task ? [[kinds[task.kind]!.verb, task] as const] : []), ...(next ? [['Next on your path', next] as const] : []), ...due.map((row) => ['Revise', row] as const), ...(scene ? [['A change of scene', scene] as const] : [])]
  // A partner can wish for what is planned anyway.
  const notes = plan.filter(([, row], i) => plan.findIndex(([, other]) => other.slug === row.slug) === i)
  const minutes = WARM_UP + [...new Set([task, next, ...due])].reduce((sum, row) => sum + Math.min(row?.minutes ?? 0, LONGEST), 0)
  const parts = ['a warm-up', task && 'something to solve', next && next !== task && 'the next step on your path', due.length > 0 && `${due.length > 1 ? 'two' : 'one'} to revise before you forget ${due.length > 1 ? 'them' : 'it'}`, scene && 'a change of scene if you like']
  const sentence = new Intl.ListFormat('en').format(parts.filter((part) => typeof part === 'string'))
  const first = task ?? next ?? due[0] ?? scene
  const days = streak(timesOf(attempts, lessons))

  return (
    <div className="mx-auto max-w-6xl px-5 pb-16">
      {call}
      <Hero>
        <Selected className="ml-1 w-fit">
          <h1 className="title text-[clamp(2.6rem,5vw,3.9rem)] leading-[1.02]">Pick up the pen.<br />{minutes} minutes today.</h1>
        </Selected>
        <p className="mt-9 max-w-md text-lg text-pretty text-muted first-letter:uppercase">{sentence}.</p>
        {first && <Link to={first.path} className="btn-primary mt-7 max-w-full px-6 py-3 text-base whitespace-normal!">{first.due ? 'Revise' : first.started ? 'Go on with' : kinds[first.kind]!.verb} “{first.title}”</Link>}
      </Hero>

      <Frame name="Today" className="mt-2">
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,14.5rem),1fr))] gap-6">
          <li className="grid grid-rows-[auto_1fr] gap-2">
            <Label>Warm up</Label>
            <WarmUp track={main?.track} />
          </li>
          {notes.map(([label, row], i) => (
            <li key={row.slug} className="grid grid-rows-[auto_1fr] gap-2"><Label>{label}</Label><CardNote row={row} index={i + 1} doodle={tracks[row.track]!.doodle} /></li>
          ))}
        </ul>
        <div className="mt-7 flex flex-wrap items-center gap-4">
          {days > 0 ? <><Tally count={days} /><p className="hand text-2xl">{days} {days === 1 ? 'day' : 'days'} in a row</p></> : <p className="hand text-2xl text-muted">Run one check today, and the first mark of your streak goes here.</p>}
        </div>
      </Frame>

      <section className="mt-16">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <h2 className="title text-4xl">Your paths</h2>
          <Link to="/map" className="btn px-5 py-2 text-[0.94rem]">The whole board</Link>
        </header>
        <ul className="grid gap-4.5">{ways.map((way) => <li key={way.track}><Trail way={way} /></li>)}</ul>
      </section>
    </div>
  )
}

const Label = ({ children }: { children: string }) => <p className="hand text-xl leading-none text-accent">{children}</p>
