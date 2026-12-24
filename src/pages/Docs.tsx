import { useLiveQuery } from 'dexie-react-hooks'
import { Link, useSearchParams } from 'react-router'
import { getReadDocs } from '../db'
import { lessons } from '../learn'
import { docs } from '../learn/docs'
import { DocsFrame } from '../learn/DocsFrame'
import { hue } from '../Scene'

const pages = docs.flatMap((section) => section.pages)

/** The official documentation in reading order, next to the chapters that tell the same story. */
export function Docs() {
  const read = useLiveQuery(getReadDocs)
  const [params] = useSearchParams()
  if (!read) return null
  const done = new Set(read.map((doc) => doc.path))
  const { path } = pages.find((page) => page.path === params.get('page')) ?? pages.find((page) => !done.has(page.path)) ?? pages[0]!

  return (
    <div style={hue('part-1')} className="grid grid-cols-[minmax(0,1fr)] lg:h-full lg:grid-cols-[21rem_minmax(0,1fr)]">
      <nav aria-label="Documentation" className="overflow-auto border-line px-4 py-6 max-lg:max-h-[45vh] max-lg:border-b lg:border-r">
        <h1 className="px-2 font-display text-2xl font-semibold tracking-tight">Official docs</h1>
        <p className="mt-1 px-2 text-sm text-muted">{pages.filter((page) => done.has(page.path)).length} of {pages.length} pages read</p>
        {docs.map((section) => (
          <section key={section.title} className="mt-6">
            <h2 className="px-2 text-sm font-medium text-muted">{section.title}</h2>
            <ul className="mt-1">
              {section.pages.map((page) => {
                const chapters = lessons.filter((l) => l.docs.some((d) => d.split('#')[0] === page.path))
                return (
                  <li key={page.path} className={`flex items-baseline gap-2 rounded-md px-2 text-sm ${page.path === path ? 'bg-raised' : ''}`}>
                    <Link to={`/docs?page=${page.path}`} aria-current={page.path === path ? 'page' : undefined} className={`min-w-0 flex-1 py-1.5 hover:text-accent ${page.path === path ? 'text-ink' : done.has(page.path) ? 'text-muted' : 'text-ink'}`}>
                      {page.title}
                      {done.has(page.path) && <span className="ml-2 text-xs text-pass">Read</span>}
                    </Link>
                    {chapters.map((c) => (
                      <Link key={c.slug} to={`/learn/${c.slug}`} title={`Chapter: ${c.topic}`} style={hue(`part-${c.part}`)} className="shrink-0 rounded px-1.5 text-xs text-accent hover:bg-accent/20">Ch. {c.order}</Link>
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
