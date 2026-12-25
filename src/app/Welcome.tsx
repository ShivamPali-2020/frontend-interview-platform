import { Link } from 'react-router'
import { Barbell, Rack } from '@/design/Barbell'
import { Arrow, Frame, Note, Selected } from '@/design/board'
import { timeOf, type Step } from '@/lib/path'
import { kinds, tracks } from '@/lib/registry'
import type { Role } from '@/lib/roles'
import type { Way } from '@/lib/today'

/** The first visit: what this is, what you train for, and your first steps. */
export const Welcome = ({ roles, way }: { roles: Role[]; way?: Way }) => (
  <div className="mx-auto max-w-6xl px-5 pb-20">
    <header className="flex flex-wrap items-end justify-between gap-x-15 gap-y-9 pt-[clamp(1.9rem,4vw,3.5rem)]">
      <Selected className="ml-2">
        <h1 className="title text-[clamp(2.6rem,5.8vw,5.1rem)] leading-none">Train for your<br />next interview.</h1>
      </Selected>
      <p className="flex-[0_1_26rem] text-lg text-pretty text-muted sm:text-[1.19rem]">Learn it, solve what really goes wrong at work, then defend it in a mock interview. Free, and without an account.</p>
    </header>

    <section aria-label="Your roles" className="mt-[clamp(2.4rem,4vw,3.6rem)]">
      <p className="hand text-center text-[1.75rem] leading-tight text-balance text-muted">What do you train for? Put it on the bar.</p>
      <Barbell roles={roles} />
      <Rack roles={roles} />
      {way && (
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5.5 gap-y-3.5 text-center">
          <Link to={`/${way.track}`} className="btn-primary px-6.5 py-3 text-[1.06rem]">Start with {tracks[way.track]!.title}</Link>
          <span className="text-muted">You can change the plates at any time, in the bar at the top.</span>
        </div>
      )}
    </section>

    {way?.next && <Begin way={way} next={way.next} />}
  </div>
)

/** The first station, from the first step that is left. */
function Begin({ way: { track, stations, at }, next }: { way: Way; next: Step }) {
  const { steps } = stations[at]!
  const left = steps.slice(steps.indexOf(next))
  const lessons = left.filter((step) => kinds[step.kind]!.teaches)
  const task = left.find((step) => !kinds[step.kind]!.teaches)
  const rest = lessons.slice(2)
  const label = (step: Step) => <span className="hand text-xl leading-tight text-accent">{steps.indexOf(step) + 1}. {kinds[step.kind]!.verb}</span>
  return (
    <Frame name="Your path begins here" className="mt-20">
      <ol className="grid grid-cols-[repeat(auto-fit,minmax(min(13.5rem,100%),1fr))] gap-5">
        {lessons.slice(0, 2).map((step) => (
          <li key={step.slug} className="grid">
            <Link to={step.path} className="sheet flex flex-col px-4.5 py-4 transition-colors hover:bg-raised">
              {label(step)}
              <span className="mt-1.5 text-lg leading-tight font-bold">{step.title}</span>
              <span className="hand mt-auto pt-4 text-xl leading-none text-muted">{step.minutes} min</span>
            </Link>
          </li>
        ))}
        {rest.length > 0 && (
          <li className="grid min-h-28 place-items-center content-center gap-1 p-4 text-center text-muted">
            <Arrow className="w-24" />
            <span className="hand text-[1.45rem] leading-tight">{rest.length} more {kinds[rest[0]!.kind]!.unit}{rest.length > 1 && 's'},<br />{timeOf(rest.reduce((sum, step) => sum + step.minutes!, 0))} together</span>
          </li>
        )}
        {task && (
          <li className="grid">
            <Note to={task.path} colour={tracks[task.track]!.colour} tilt={1.2} className="min-h-44">
              {label(task)}
              <span className="title mt-1.5 text-xl leading-tight">{task.title}</span>
              <span className="mt-1 text-sm text-muted">{task.concepts?.join(', ') ?? task.setting}</span>
              <span className="hand mt-auto pt-4 text-xl leading-none">{task.minutes} min</span>
            </Note>
          </li>
        )}
      </ol>
      <p className="mt-6 text-muted">You know that already? One click skips a step. <Link to={`/${track}`} className="font-bold text-accent underline underline-offset-4 hover:text-ink">See all {stations.length} stations</Link></p>
    </Frame>
  )
}
