import { Link } from 'react-router'
import { Drawn } from '@/design/board'
import { CardNote } from '@/design/CardNote'
import { tracks } from '@/lib/registry'
import { counts, sectionsOf } from '@/lib/sections'
import { useProgress } from '@/lib/useProgress'

/** Everything in one topic. A new kind of exercise appears here by itself. */
export function TrackPage({ slug }: { slug: string }) {
  const track = tracks[slug]!
  const rows = useProgress()?.rows.filter((row) => row.track === slug)
  if (!rows) return null
  const sections = sectionsOf(slug, rows)
  const counted = rows.filter(counts)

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
      {sections.length > 1 && (
        <nav aria-label="In this topic" className="mt-8 flex flex-wrap gap-2">
          {sections.map(({ kind, title, groups }) => <a key={kind} href={`#${kind}`} className="btn">{title} <span className="opacity-60">{groups.flatMap((group) => group.rows).length}</span></a>)}
          {rows.some((row) => row.questionCount) && <Link to={track.parts ? '/questions' : `/questions?part=${encodeURIComponent(track.title)}`} className="btn">Interview questions</Link>}
        </nav>
      )}
      {sections.map(({ kind, title, about, groups }) => (
        <section key={kind} id={kind} className="mt-16">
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
    </div>
  )
}
