import { lazy, Suspense } from 'react'
import { Link } from 'react-router'
import { Drawn, Frame } from '@/design/board'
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
const Output = lazy(() => import('@/features/output/Output'))

/** Everything in one topic. If it is not ready yet, what will be there. */
export default function TrackPage({ slug, tab }: { slug: string; tab?: string }) {
  const { title, colour, promise, doodle, soon, resources = [] } = tracks[slug]!
  return (
    <div data-note={colour} className="mx-auto max-w-6xl px-5 pt-7 pb-20">
      <header className="flex flex-wrap items-end justify-between gap-8">
        <div className="rise max-w-2xl">
          <h1 className="title text-6xl leading-none sm:text-8xl">{title}</h1>
          <p className="mt-5 text-xl text-pretty text-muted">{promise}</p>
        </div>
        <Drawn viewBox="-4 -4 208 118" paths={doodle} delay={0.3} className="w-60 max-lg:hidden" />
      </header>
      {soon ? (
        <>
          <Frame name="Coming soon" className="mt-16">
            <ul className="space-y-4 text-lg">
              {soon.map((what, i) => (
                <li key={what} className="flex items-start gap-4">
                  <Drawn viewBox="0 0 26 26" paths={['M4 5L22 4L23 22L4 23z']} delay={0.3 + i * 0.25} className="mt-0.5 size-6.5 shrink-0 text-accent" />
                  <span className="max-w-prose text-pretty">{what}</span>
                </li>
              ))}
            </ul>
          </Frame>
          <div className="mt-16"><Resources all={resources} title="Until then, read this" /></div>
        </>
      ) : <Topic key={slug} slug={slug} tab={tab} />}
    </div>
  )
}

/** The tabs of a topic. A new exercise or a new kind appears here by itself. */
function Topic({ slug, tab }: { slug: string; tab?: string }) {
  const { title } = tracks[slug]!
  const progress = useProgress()
  const roles = useRoles()
  if (!progress || !roles) return null
  const rows = progress.rows.filter((row) => isFor(row, roles))
  const tabs = tabsOf(slug, rows)
  const open = tabs.find((t) => t.tab === tab) ?? tabs[0]!
  const next = open.tab !== 'watch' && nextOf(open.rows)
  const teaches = open.tab === 'practice' && tabs.some((t) => t.tab === 'path')

  return (
    <>
      <Tabs label="In this topic" tabs={tabs.map((t) => ({ to: `/${slug}/${t.tab}`, title: TABS[t.tab], short: SHORT[t.tab] }))} open={`/${slug}/${open.tab}`} />

      <div key={open.tab} className="pt-10">
        {open.tab === 'path' && <Stations path={pathOf(slug, rows, progress.skipped)} title={title} />}
        {next && (
          <div className="mb-10 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link to={next.path} className="btn-primary px-6 py-3 text-base whitespace-normal!">{next.due ? 'Revise' : next.started ? 'Go on with' : 'Start with'} “{next.title}”</Link>
            {open.resources.length > 0 && <a href="#more" className="btn px-6 py-3 text-base">Read more</a>}
            {teaches && <p className="text-muted">New to {title}? <Link to={`/${slug}/path`} className="font-bold text-accent underline underline-offset-4 hover:text-ink">Follow the path</Link>. It teaches first.</p>}
          </div>
        )}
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
          <Suspense fallback={<p className="hand text-2xl text-accent">One moment…</p>}>
            {open.tab === 'rapid' && <Rapid track={slug} />}
            {open.tab === 'output' && <Output track={slug} />}
          </Suspense>
          {open.resources.length > 0 && <Resources all={open.resources} />}
        </div>
      </div>
    </>
  )
}

const Resources = ({ all, title = 'Read more' }: { all: Resource[]; title?: string }) => (
  <section id="more">
    <h2 className="title text-4xl"><span className="marker">{title}</span></h2>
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
