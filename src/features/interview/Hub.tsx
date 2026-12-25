import { useLiveQuery } from 'dexie-react-hooks'
import { lazy, Suspense, type CSSProperties } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { Note, tiltOf } from '@/design/board'
import { Icon } from '@/design/Icon'
import { Tabs } from '@/design/Tabs'
import { getInterviews, type Interview } from '@/lib/db'
import { cardOf } from '@/lib/registry'
import { Face } from './Face'
import Lobby from './Lobby'
import { homeAccent, names, PEOPLE } from './people'
import { ROUNDS, screenOf, type Setup } from './rounds'

const Rapid = lazy(() => import('@/features/questions/Rapid'))

/** The ways to practise, by their address. */
const WAYS: Record<string, { title: string; short: string; about: string; soon?: boolean }> = {
  '/interview': { title: 'Mock interview', short: 'Mock', about: 'Hello, a bit about you, and then “okay, let’s build …”. Which round do you want?' },
  '/interview/quick': { title: 'Quick questions', short: 'Quick', about: 'Answer before you look: two for a warm-up, or ten in five minutes.' },
  '/interview/day': { title: 'Interview day', short: 'Whole day', about: 'Four rounds with breaks. Every interviewer reads the notes of the one before.', soon: true },
  '/interview/friend': { title: 'With a friend', short: 'Friend', about: 'One link, one editor, one board. You ask, then you swap.', soon: true },
}
const topics = Object.keys(ROUNDS) as Setup['topic'][]
const WHERE = { editor: 'in the editor', board: 'on the whiteboard', project: 'with a running app' }

/** Everything that is about speaking. A round, or the problem of a design, opens the page where you set up the call. */
export default function Hub() {
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const past = useLiveQuery(getInterviews)
  const { about, soon } = WAYS[pathname]!
  const calling = pathname === '/interview'
  if (calling && (params.has('design') || params.has('defend') || topics.some((topic) => topic === params.get('round')))) return <Lobby />

  return (
    <div data-note="green" className="mx-auto max-w-6xl px-5 pt-7 pb-20">
      <header className="rise flex flex-wrap items-end justify-between gap-x-10 gap-y-7">
        <div className="max-w-2xl flex-[1_1_24rem]">
          <h1 className="title text-6xl leading-none sm:text-8xl">Interview</h1>
          <p className="mt-5 text-xl text-pretty text-muted">Out loud, with somebody who listens, asks back and remembers what you said.</p>
        </div>
        <Team />
      </header>
      <Tabs label="Ways to practise" tabs={Object.entries(WAYS).map(([to, way]) => ({ to, ...way }))} open={pathname} />
      {soon ? (
        <div className="mt-10 rounded-3xl border-[1.5px] border-dashed border-edge px-6 py-14 text-center">
          <p className="hand mx-auto max-w-xl text-3xl leading-tight text-balance text-accent">{about}</p>
          <p className="mt-4 text-muted">Coming soon</p>
        </div>
      ) : <p className="hand mt-9 mb-6 text-[1.7rem] leading-tight text-balance text-accent">{about}</p>}
      {calling && (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(18.5rem,100%),1fr))] gap-6.5">
          {topics.map((topic, i) => (
            <li key={topic} className="grid">
              <Note to={`/interview?${new URLSearchParams({ round: topic })}`} colour={ROUNDS[topic].colour} tilt={tiltOf(topic)} index={i} className="min-h-47">
                <h2 className="title text-2xl leading-tight">{topic}</h2>
                <span className="mt-2 text-[0.95rem] leading-snug text-muted">{ROUNDS[topic].about}</span>
                <span className="hand mt-auto pt-4 text-[1.35rem] leading-none">{WHERE[screenOf(topic)]}</span>
              </Note>
            </li>
          ))}
          <li className="grid">
            <Note to="/interview/example" colour="green" tilt={1} index={topics.length} className="min-h-47">
              <h2 className="title flex items-center gap-2 text-2xl leading-tight">Watch one first <Icon name="play" className="size-6" /></h2>
              <span className="mt-2 text-[0.95rem] leading-snug text-muted">A whole call in three minutes, from hello to the report. Nobody listens to you there.</span>
              <span className="hand mt-auto pt-4 text-[1.35rem] leading-none">an example</span>
            </Note>
          </li>
        </ul>
      )}
      {calling && !!past?.length && <Past interviews={past.toReversed()} />}
      {pathname === '/interview/quick' && <Suspense fallback={<p className="hand text-2xl text-accent">One moment…</p>}><Rapid /></Suspense>}
    </div>
  )
}

/** Everybody who can call you. Those who talk like you come first. */
const Team = () => (
  <figure className="w-full max-w-88">
    <ul className="grid grid-cols-8 gap-1.5 *:rounded-xl sm:grid-cols-4 sm:gap-2 sm:*:rounded-2xl">
      {names.toSorted((a, b) => Number(PEOPLE[b].accent === homeAccent()) - Number(PEOPLE[a].accent === homeAccent())).map((name, i) => (
        <li key={name} title={name} data-note={PEOPLE[name].colour} className="overflow-hidden border-[1.5px] border-edge bg-note" style={{ '--blink': `${i * -0.7}s` } as CSSProperties}><Face name={name} /></li>
      ))}
    </ul>
    <figcaption className="hand mt-2 text-lg leading-tight text-muted">They are drawn, and an AI speaks for them.</figcaption>
  </figure>
)

const Past = ({ interviews }: { interviews: Interview[] }) => (
  <section className="mt-16">
    <h2 className="title mb-6 text-3xl">Your interviews</h2>
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {interviews.map((i, index) => (
        <li key={i.id} className="grid">
          <Note to={`/interview/${i.id}`} colour={ROUNDS[i.topic].colour} tilt={tiltOf(String(i.startedAt))} index={index}>
            <span className="title text-xl leading-tight">{i.report?.verdict ?? (i.endedAt ? 'Report is missing' : 'Not finished')}</span>
            <span className="mt-1 text-sm">{i.defends ? `Your code for “${cardOf(i.defends)?.title ?? i.topic}”` : i.topic}, {i.level.toLowerCase()} level</span>
            <span className="hand mt-4 text-lg">{new Date(i.startedAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}</span>
          </Note>
        </li>
      ))}
    </ul>
  </section>
)
