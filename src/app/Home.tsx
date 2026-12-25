import { Link } from 'react-router'
import { Drawn, Frame, Note, Selected, Tally, tiltOf } from '@/design/board'
import { CardNote } from '@/design/CardNote'
import { firstName } from '@/features/partners/friend'
import { useAccount } from '@/lib/account'
import { streak } from '@/lib/db'
import { kinds, tracks } from '@/lib/registry'
import { timesOf } from '@/lib/summary'
import { today } from '@/lib/today'
import { useProgress, type Row } from '@/lib/useProgress'
import { Hero } from './Hero'
import { SOON } from './soon'

const WARM_UP = 5
const SPEECH = ['M30 20h82a6 6 0 0 1 6 6v36a6 6 0 0 1-6 6H70L50 88V68H30a6 6 0 0 1-6-6V26a6 6 0 0 1 6-6z', 'M136 44h40a6 6 0 0 1 6 6v28a6 6 0 0 1-6 6h-6v16l-16-16h-18a6 6 0 0 1-6-6V50a6 6 0 0 1 6-6z']

/** How much a topic has of its first kind, such as "31 problems and more". A series counts by its videos. */
const contentOf = (rows: Row[]) => {
  const [kind, ...others] = Object.keys(kinds).filter((kind) => rows.some((row) => row.kind === kind))
  if (!kind) return 'soon'
  const count = rows.filter((row) => row.kind === kind).reduce((sum, { seasons }) => sum + (seasons?.flatMap((s) => s.videos).length ?? 1), 0)
  return `${count} ${kinds[kind]!.unit}${count === 1 ? '' : 's'}${others.length ? ' and more' : ''}`
}

export function Home() {
  const progress = useProgress()
  const { person, partners, challenges } = useAccount()
  if (!progress) return null
  const { rows, attempts, lessons } = progress
  const { main, due, chapter } = today(rows)
  // What your partners want you to solve.
  const wishes = challenges.filter((c) => c.receiver === person?.id).flatMap(({ sender, slug }) => {
    const [from, row] = [partners.find((p) => p.id === sender), rows.find((row) => row.slug === slug && !row.open)]
    return from && row ? [[`From ${firstName(from)}`, row] as const] : []
  }).slice(0, 2)
  const plan = [...due.map((row) => ['Revise', row] as const), ...(main ? [['Main problem', main] as const] : []), ...(chapter ? [['Next chapter', chapter] as const] : [])].slice(0, 3)
  // A partner can wish for what is planned anyway.
  const notes = [...wishes, ...plan].filter(([, row], i, all) => all.findIndex(([, other]) => other === row) === i)
  const minutes = WARM_UP + [...(main ? [main] : []), ...due].reduce((sum, row) => sum + row.minutes!, 0)
  const days = streak(timesOf(attempts, lessons))
  const first = due[0] ?? main ?? chapter

  return (
    <div className="mx-auto max-w-6xl px-5 pb-16">
      <Hero>
        <Selected className="ml-1 w-fit">
          <h1 className="title text-[clamp(2.6rem,5vw,3.9rem)] leading-[1.02]">Pick up the pen.<br />{minutes} minutes today.</h1>
        </Selected>
        <p className="mt-9 max-w-md text-lg text-pretty text-muted">
          {main ? `A warm-up, “${main.title}”` : 'A warm-up'}
          {due.length === 0 && ', and nothing to revise.'}
          {due.length === 1 && `, and “${due[0]!.title}” to revise before you forget it.`}
          {due.length === 2 && `, and two to revise before you forget them.`}
        </p>
        {first && <Link to={first.path} className="btn-primary mt-7 px-6 py-3 text-base">{first.due ? `Revise “${first.title}”` : first.started ? `Go on with “${first.title}”` : `Start with “${first.title}”`}</Link>}
      </Hero>

      <Frame name="Today" className="mt-2">
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,14.5rem),1fr))] gap-6">
          <li className="grid grid-rows-[auto_1fr] gap-2">
            <Label>Warm up</Label>
            <Note to="/questions" colour="green" tilt={-1.2}>
              <Drawn viewBox="0 0 206 118" paths={SPEECH} className="mx-auto mb-3 h-28" />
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

      <h2 className="title mt-20 mb-8 text-4xl">Pick a corner of the board</h2>
      <ul className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
        {Object.entries(tracks).map(([slug, { title, colour, doodle }], i) => {
          const own = rows.filter((row) => row.track === slug)
          return <li key={slug} className="grid"><Corner to={`/${slug}`} title={title} about={contentOf(own)} doodle={doodle} colour={colour} index={i} /></li>
        })}
        <li className="grid"><Corner to="/interview" title="Interview" about="Out loud, with a shared whiteboard" doodle={SPEECH} colour="green" index={3} /></li>
      </ul>

      <h3 className="hand mt-14 mb-4 text-2xl text-muted">Coming soon</h3>
      <ul className="grid grid-cols-2 gap-4 sm:gap-7 lg:grid-cols-4">
        {SOON.map(({ title, doodle }) => (
          <li key={title} className="flex flex-col rounded-2xl border-[1.5px] border-dashed border-faint p-4 text-faint">
            <span className="title text-xl">{title}</span>
            <Drawn viewBox="-4 -4 208 118" paths={doodle} className="mx-auto mt-3 w-28 opacity-70" />
          </li>
        ))}
      </ul>
    </div>
  )
}

const Label = ({ children }: { children: string }) => <p className="hand text-xl leading-none text-accent">{children}</p>

type CornerProps = Pick<Parameters<typeof Note>[0], 'to' | 'colour' | 'index'> & { title: string; about: string; doodle: string[] }

const Corner = ({ title, about, doodle, ...note }: CornerProps) => (
  <Note {...note} tilt={tiltOf(title)} className="min-h-60">
    <span className="title text-2xl">{title}</span>
    <span className="hand text-xl leading-tight">{about}</span>
    <Drawn viewBox="-4 -4 208 118" paths={doodle} delay={0.5} className="mx-auto mt-auto w-44 pt-4" />
  </Note>
)
