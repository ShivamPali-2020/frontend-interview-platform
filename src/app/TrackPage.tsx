import { lazy, Suspense } from 'react'
import { Link } from 'react-router'
import { Drawn } from '@/design/board'
import { CardNote } from '@/design/CardNote'
import { Tabs } from '@/design/Tabs'
import { Stations } from '@/features/path/Stations'
import { Playlists } from '@/kinds/videos/Playlist'
import { pathOf } from '@/lib/path'
import { tracks, type Resource } from '@/lib/registry'
import { isFor, useRoles } from '@/lib/roles'
import { tabsOf } from '@/lib/sections'
import { SHORT, TABS } from '@/lib/tabs'
import { nextOf, useProgress } from '@/lib/useProgress'

const Rapid = lazy(() => import('@/features/questions/Rapid'))

/** Everything in one topic, in tabs. A new exercise or a new kind appears here by itself. */
export function TrackPage({ slug, tab }: { slug: string; tab?: string }) {
  const track = tracks[slug]!
  const progress = useProgress()
  const roles = useRoles()
  if (!progress || !roles) return null
  const rows = progress.rows.filter((row) => isFor(row, roles))
  const tabs = tabsOf(slug, rows)
  const open = tabs.find((t) => t.tab === tab) ?? tabs[0]!
  const next = open.tab !== 'watch' && nextOf(open.rows)

  return (
    <div data-note={track.colour} className="mx-auto max-w-6xl px-5 pt-7 pb-20">
      <header className="flex flex-wrap items-end justify-between gap-8">
        <div className="rise max-w-2xl">
          <h1 className="title text-6xl leading-none sm:text-8xl">{track.title}</h1>
          <p className="mt-5 text-xl text-pretty text-muted">{track.promise}</p>
        </div>
        <Drawn viewBox="-4 -4 208 118" paths={track.doodle} delay={0.3} className="w-60 max-lg:hidden" />
      </header>

      <Tabs label="In this topic" tabs={tabs.map((t) => ({ to: `/${slug}/${t.tab}`, title: TABS[t.tab], short: SHORT[t.tab] }))} open={`/${slug}/${open.tab}`} />

      <div key={open.tab} className="pt-10">
        {open.tab === 'path' && <Stations path={pathOf(slug, rows, progress.skipped)} title={track.title} />}
        {next && (
          <p className="mb-10 flex flex-wrap gap-3">
            <Link to={next.path} className="btn-primary px-6 py-3 text-base whitespace-normal!">{next.due ? 'Revise' : next.started ? 'Go on with' : 'Start with'} “{next.title}”</Link>
            {open.resources.length > 0 && <a href="#more" className="btn px-6 py-3 text-base">Read more</a>}
          </p>
        )}
        {!rows.some((row) => row.track === slug) && <p className="hand mb-12 max-w-2xl text-3xl leading-tight text-balance text-accent">The exercises for this topic are on their way. Until then, this is worth reading.</p>}
        <div className="space-y-16">
          {open.sections.map(({ kind, title, about, groups }) => kind === 'videos' ? <Playlists key={kind} rows={groups.flatMap((group) => group.rows)} /> : (
            <section key={kind}>
              <h2 className="title text-4xl"><span className="marker">{title}</span></h2>
              <p className="mt-2 max-w-prose text-muted">{about}</p>
              {groups.map((group, i) => (
                <section key={i} className="mt-9">
                  {group.title && (
                    <header className="mb-5 flex flex-wrap items-baseline gap-x-4">
                      <h3 className="title text-2xl">{group.title}</h3>
                      <p className="hand text-xl text-muted">{group.about ?? `${group.rows.filter((row) => row.done).length} of ${group.rows.length}`}</p>
                    </header>
                  )}
                  <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,15.5rem),1fr))] gap-6">
                    {group.rows.map((row, i) => <li key={row.slug}><CardNote row={row} index={Math.min(i, 9)} /></li>)}
                  </ul>
                </section>
              ))}
            </section>
          ))}
          {open.tab === 'rapid' && <Suspense fallback={<p className="hand text-2xl text-accent">One moment…</p>}><Rapid track={slug} /></Suspense>}
          {open.resources.length > 0 && <Resources all={open.resources} />}
        </div>
      </div>
    </div>
  )
}

const Resources = ({ all }: { all: Resource[] }) => (
  <section id="more">
    <h2 className="title text-4xl"><span className="marker">Read more</span></h2>
    <p className="mt-2 max-w-prose text-muted">From the people who know it best.</p>
    <ul className="mt-7 grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] gap-5">
      {all.map(({ title, about, to }) => {
        const away = /^https:/.test(to)
        return (
          <li key={to}>
            <Link to={to} {...(away && { target: '_blank', rel: 'noreferrer' })} className="sheet flex h-full flex-col p-5 transition-colors hover:bg-raised">
              <span className="title text-xl">{title}</span>
              <span className="mt-1 text-muted">{about}</span>
              <span className="mt-auto pt-3 text-sm font-semibold text-accent">{away ? `${new URL(to).host} ↗` : 'Open it here'}</span>
            </Link>
          </li>
        )
      })}
    </ul>
  </section>
)
