import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Barbell, Rack } from '@/design/Barbell'
import { Frame, Selected } from '@/design/board'
import { CardNote } from '@/design/CardNote'
import { tracks } from '@/lib/registry'
import type { Role } from '@/lib/roles'
import type { Way } from '@/lib/today'
import { WarmUp } from './WarmUp'

/** The first visit: what this is, what you train for, and something to solve. */
export function Welcome({ roles, ways, call }: { roles: Role[]; ways: Way[]; /** Somebody wants to interview you. */ call: ReactNode }) {
  const [first, ...others] = ways.flatMap((way) => way.task ?? []).slice(0, 3)
  return (
    <div className="mx-auto max-w-6xl px-5 pb-20">
      {call}
      <header className="flex flex-wrap items-end justify-between gap-x-15 gap-y-9 pt-[clamp(1.9rem,4vw,3.5rem)]">
        <Selected className="ml-2">
          <h1 className="title text-[clamp(2.6rem,5.8vw,5.1rem)] leading-none">Train for your<br />next interview.</h1>
        </Selected>
        <p className="flex-[0_1_26rem] text-lg text-pretty text-muted sm:text-[1.19rem]">Solve what really goes wrong at work, learn what you miss, then defend it in a mock interview. Free, and without an account.</p>
      </header>

      <section aria-label="Your roles" className="mt-[clamp(2.4rem,4vw,3.6rem)]">
        <p className="hand text-center text-[1.75rem] leading-tight text-balance text-muted">What do you train for? Put it on the bar.</p>
        <Barbell roles={roles} />
        <Rack roles={roles} />
        {first && (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5.5 gap-y-3.5 text-center">
            <Link to={`/${first.track}`} className="btn-primary px-6.5 py-3 text-[1.06rem]">Start with {tracks[first.track]!.title}</Link>
            <span className="text-muted">You can change the plates at any time, in the bar at the top.</span>
          </div>
        )}
      </section>

      {first && (
        <Frame name="Try one now" className="mt-20">
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,14.5rem),1fr))] gap-6 *:grid">
            <li><CardNote row={first} /></li>
            <li><WarmUp track={first.track} index={1} /></li>
            {others.map((row, i) => <li key={row.slug}><CardNote row={row} index={i + 2} doodle={tracks[row.track]!.doodle} /></li>)}
          </ul>
          <p className="mt-7 text-muted">Would you rather learn it first? <Link to={`/${first.track}/path`} className="font-bold text-accent underline underline-offset-4 hover:text-ink">Follow the path</Link>. It teaches every idea before it asks for it.</p>
        </Frame>
      )}
    </div>
  )
}
