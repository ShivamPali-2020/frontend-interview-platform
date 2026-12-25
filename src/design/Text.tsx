import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cardOf } from '@/lib/registry'

/** Renders `code`, **bold** and [[slug]], a link to another exercise. Bold text may contain the others. */
export const Rich = ({ text }: { text: string }): ReactNode =>
  text.split(/(\*\*.+?\*\*|`[^`]+`|\[\[[\w-]+\]\])/).map((part, i) => {
    if (i % 2 === 0) return part
    if (part.startsWith('[[')) return <Reference key={i} slug={part.slice(2, -2)} />
    return part.startsWith('`')
      ? <code key={i} className="rounded-md bg-raised px-1 py-0.5 font-mono text-[0.86em]">{part.slice(1, -1)}</code>
      : <strong key={i} className="font-bold"><Rich text={part.slice(2, -2)} /></strong>
  })

/** A chapter shows its number, so that no text has to know it. */
function Reference({ slug }: { slug: string }) {
  const card = cardOf(slug)
  if (!card) return slug
  return <Link to={card.path} title={card.title} className="font-semibold text-accent underline decoration-2 underline-offset-3 hover:text-ink">{card.part ? card.order : card.title}</Link>
}

export const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section>
    <h2 className="title mb-2 text-lg">{title}</h2>
    {children}
  </section>
)

export const List = ({ items }: { items: string[] }) => (
  <ul className="max-w-prose list-disc space-y-1.5 pl-5 marker:text-accent">
    {items.map((item) => <li key={item}><Rich text={item} /></li>)}
  </ul>
)

export const Code = ({ children }: { children: string }) => (
  <pre className="overflow-x-auto rounded-xl border-[1.5px] border-line bg-raised/50 p-4 font-mono text-[13px] leading-relaxed">{children}</pre>
)
