import type { ReactNode } from 'react'

/** Renders `code` and **bold** spans. Bold text may contain code. */
export const Rich = ({ text }: { text: string }): ReactNode =>
  text.split(/(\*\*.+?\*\*|`[^`]+`)/).map((part, i) => {
    if (i % 2 === 0) return part
    return part.startsWith('`')
      ? <code key={i} className="rounded-md bg-raised px-1 py-0.5 font-mono text-[0.86em]">{part.slice(1, -1)}</code>
      : <strong key={i} className="font-bold"><Rich text={part.slice(2, -2)} /></strong>
  })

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
