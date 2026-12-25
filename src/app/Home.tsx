import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Drawn, Frame, Note, Selected, Tally } from '@/design/board'
import { CardNote } from '@/design/CardNote'
import { firstName } from '@/features/partners/friend'
import { Trail } from '@/features/path/Trail'
import { useAccount } from '@/lib/account'
import { streak } from '@/lib/db'
import { tracks } from '@/lib/registry'
import { addRoles, useRoles } from '@/lib/roles'
import { timesOf } from '@/lib/summary'
import { today } from '@/lib/today'
import { useProgress, type Row } from '@/lib/useProgress'
import { Hero } from './Hero'
import { Welcome } from './Welcome'

const WARM_UP = 5
const SPEECH = ['M30 20h82a6 6 0 0 1 6 6v36a6 6 0 0 1-6 6H70L50 88V68H30a6 6 0 0 1-6-6V26a6 6 0 0 1 6-6z', 'M136 44h40a6 6 0 0 1 6 6v28a6 6 0 0 1-6 6h-6v16l-16-16h-18a6 6 0 0 1-6-6V50a6 6 0 0 1 6-6z']

/** Today: what to do now. The first visit gets a page of its own. */
export function Home() {
  const progress = useProgress()
  const roles = useRoles()
  const { person, partners, challenges } = useAccount()
  const [params, setParams] = useSearchParams()
  const train = params.get('train')
  // `/?train=backend` puts that plate on the bar, for example for a link in a group.
  useEffect(() => {
    if (train) void addRoles(train.split(/[\s,+]+/)).then(() => setParams({}, { replace: true }))
  }, [train])
  if (!progress || !roles) return null

  const { rows, attempts, lessons, episodes, skipped } = progress
  const { ways, main, other, due } = today(rows, skipped, roles)
  // What your partners want you to solve.
  const wishes = challenges.filter((c) => c.receiver === person?.id).flatMap(({ sender, slug }) => {
    const [from, row] = [partners.find((p) => p.id === sender), rows.find((row) => row.slug === slug && !row.open)]
    return from && row ? [[`From ${firstName(from)}`, row] as const] : []
  }).slice(0, 2)
  if (![attempts, lessons, episodes, wishes].some((list) => list.length)) return <Welcome roles={roles} way={main} />

  const next = main?.next
  const plan: (readonly [string, Row])[] = [...wishes, ...(next ? [['Next on your path', next] as const] : []), ...due.map((row) => ['Revise', row] as const), ...(other ? [['A change of scene', other.next!] as const] : [])]
  // A partner can wish for what is planned anyway.
  const notes = plan.filter(([, row], i) => plan.findIndex(([, other]) => other.slug === row.slug) === i)
  const minutes = WARM_UP + [...(next ? [next] : []), ...due].reduce((sum, row) => sum + (row.minutes ?? 0), 0)
  const parts = ['a warm-up', next && 'the next step on your path', due.length > 0 && `${due.length > 1 ? 'two' : 'one'} to revise before you forget ${due.length > 1 ? 'them' : 'it'}`, other && 'a change of scene if you like']
  const sentence = new Intl.ListFormat('en').format(parts.filter((part) => typeof part === 'string'))
  const first = next ?? due[0] ?? other?.next
  const begun = first?.started || main?.steps.some((step) => step.done)
  const days = streak(timesOf(attempts, lessons))

  return (
    <div className="mx-auto max-w-6xl px-5 pb-16">
      <Hero>
        <Selected className="ml-1 w-fit">
          <h1 className="title text-[clamp(2.6rem,5vw,3.9rem)] leading-[1.02]">Pick up the pen.<br />{minutes} minutes today.</h1>
        </Selected>
        <p className="mt-9 max-w-md text-lg text-pretty text-muted first-letter:uppercase">{sentence}.</p>
        {first && <Link to={first.path} className="btn-primary mt-7 max-w-full px-6 py-3 text-base whitespace-normal!">{first.due ? 'Revise' : begun ? 'Go on with' : 'Start with'} “{first.title}”</Link>}
      </Hero>

      <Frame name="Today" className="mt-2">
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,14.5rem),1fr))] gap-6">
          <li className="grid grid-rows-[auto_1fr] gap-2">
            <Label>Warm up</Label>
            <Note to="/interview/quick" colour="green" tilt={-1.2} className="min-w-0">
              <Drawn viewBox="0 0 206 118" paths={SPEECH} className="mx-auto mb-3 h-28 max-w-full" />
              <span className="title text-xl leading-tight">Answer before you look</span>
              <span className="mt-1.5 text-sm text-muted">Two interview questions, out loud</span>
              <span className="hand mt-auto pt-4 text-right text-lg leading-none">{WARM_UP} min</span>
            </Note>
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
