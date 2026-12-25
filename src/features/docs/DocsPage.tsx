import { useLiveQuery } from 'dexie-react-hooks'
import { Link, useSearchParams } from 'react-router'
import { getReadDocs } from '@/lib/db'
import { cards, tracks } from '@/lib/registry'
import { docs } from './docs'
import { DocsFrame } from './DocsFrame'

const pages = docs.flatMap((section) => section.pages)

/** The official documentation in reading order, next to the chapters that tell the same story. */
export default function Docs() {
  const read = useLiveQuery(getReadDocs)
  const [params] = useSearchParams()
  if (!read) return null
  const done = new Set(read.map((doc) => doc.path))
  const { path } = pages.find((page) => page.path === params.get('page')) ?? pages.find((page) => !done.has(page.path)) ?? pages[0]!

  return (
    <div data-full className="workspace lg:grid-cols-[21rem_minmax(0,1fr)]">
      <nav aria-label="Documentation" className="sheet overflow-auto overscroll-contain px-3 py-5 max-lg:max-h-[45vh]">
        <h1 className="title px-2 text-2xl">Official docs</h1>
        <p className="hand mt-1 px-2 text-lg text-accent">{pages.filter((page) => done.has(page.path)).length} of {pages.length} pages read</p>
        {docs.map((section) => (
          <section key={section.title} className="mt-6">
            <h2 className="px-2 text-sm font-bold">{section.title}</h2>
            <ul className="mt-1">
              {section.pages.map((page) => {
                const chapters = cards.filter((card) => card.docs?.some((d) => d.split('#')[0] === page.path))
                return (
                  <li key={page.path} className={`flex items-baseline gap-2 rounded-lg px-2 text-sm ${page.path === path ? 'bg-raised' : ''}`}>
                    <Link to={`/docs?page=${page.path}`} aria-current={page.path === path ? 'page' : undefined} className={`min-w-0 flex-1 py-1.5 hover:text-accent ${page.path === path ? 'font-semibold' : done.has(page.path) ? 'text-muted' : ''}`}>
                      {page.title}
                      {done.has(page.path) && <span className="ml-2 text-xs font-semibold text-pass">Read</span>}
                    </Link>
                    {chapters.map((c) => (
                      <Link key={c.slug} to={c.path} title={`Chapter: ${c.title}`} data-note={tracks[c.track]!.colour} className="shrink-0 rounded bg-note px-1.5 text-xs font-semibold text-pen hover:bg-ink hover:text-canvas">Ch. {c.order}</Link>
                    ))}
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </nav>
      <DocsFrame path={path} />
    </div>
  )
}
