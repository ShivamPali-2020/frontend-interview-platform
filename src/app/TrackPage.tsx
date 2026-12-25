import { lazy, Suspense, useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { Drawn } from '@/design/board'
import { CardNote } from '@/design/CardNote'
import { Shelf } from '@/kinds/videos/Shelf'
import { tracks, type Resource } from '@/lib/registry'
import { counts, tabsOf } from '@/lib/sections'
import { SHORT, TABS, type Tab } from '@/lib/tabs'
import { nextOf, useProgress } from '@/lib/useProgress'

const Rapid = lazy(() => import('@/features/questions/Rapid'))

/** Everything in one topic, in tabs. A new exercise or a new kind appears here by itself. */
export function TrackPage({ slug, tab }: { slug: string; tab?: string }) {
  const track = tracks[slug]!
  const rows = useProgress()?.rows.filter((row) => row.track === slug)
  if (!rows) return null
  const tabs = tabsOf(slug, rows)
  const open = tabs.find((t) => t.tab === tab) ?? tabs[0]!
  const counted = rows.filter(counts)
  const next = open.tab !== 'watch' && nextOf(open.rows)

  return (
    <div data-note={track.colour} className="mx-auto max-w-6xl px-5 pt-8 pb-20">
      <header className="flex flex-wrap items-end justify-between gap-8">
        <div className="rise max-w-2xl">
          <h1 className="title text-6xl leading-none sm:text-8xl">{track.title}</h1>
          <p className="mt-5 text-xl text-pretty text-muted">{track.promise}</p>
          {counted.length > 0 && <p className="hand mt-3 text-2xl text-accent">{counted.filter((row) => row.done).length} of {counted.length} done</p>}
        </div>
        <Drawn viewBox="-4 -4 208 118" paths={track.doodle} delay={0.3} className="w-60 max-sm:hidden" />
      </header>

      <Tabs slug={slug} tabs={tabs.map((t) => t.tab)} open={open.tab} />

      <div key={open.tab} className="pt-10">
        {next && (
          <p className="mb-10 flex flex-wrap gap-3">
            <Link to={next.path} className="btn-primary px-6 py-3 text-base whitespace-normal!">{next.due ? 'Revise' : next.started ? 'Go on with' : 'Start with'} “{next.title}”</Link>
            {open.resources.length > 0 && <a href="#more" className="btn px-6 py-3 text-base">Read more</a>}
          </p>
        )}
        <div className="space-y-16">
          {open.sections.map(({ kind, title, about, groups }) => kind === 'videos' ? groups.flatMap((group) => group.rows).map((row) => <Shelf key={row.slug} row={row} />) : (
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

function Tabs({ slug, tabs, open }: { slug: string; tabs: Tab[]; open: Tab }) {
  const list = useRef<HTMLUListElement>(null)
  // On a phone, not all of them fit. The open one is always visible.
  useEffect(() => {
    const { offsetLeft } = list.current!.querySelector<HTMLElement>('[aria-current]')!.parentElement!
    list.current!.scrollLeft = offsetLeft - 60
  }, [open])
  return (
    <nav aria-label="In this topic" className="mt-10 border-b-[1.5px] border-edge">
      <ul ref={list} className="relative -mb-[1.5px] flex min-h-12 items-end gap-1.5 overflow-x-auto px-1 [scrollbar-width:none] sm:gap-2 sm:px-4">
        {tabs.map((tab) => (
          <li key={tab} className="shrink-0">
            <Link to={`/${slug}/${tab}`} aria-current={tab === open ? 'page' : undefined} aria-label={TABS[tab]} className="tab block aria-[current=page]:border-b-canvas aria-[current=page]:bg-canvas max-sm:px-2.5 sm:px-5 sm:text-base">
              <span className="sm:hidden">{SHORT[tab] ?? TABS[tab]}</span>
              <span className="max-sm:hidden">{TABS[tab]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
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
