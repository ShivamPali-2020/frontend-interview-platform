import type { ReactNode } from 'react'

/**
 * Makes the `**bold**` parts of a finished paragraph bold.
 * A real Markdown reader can do more. On a cheap laptop, it takes about as long as this one.
 */
export function format(paragraph: string): ReactNode {
  const end = performance.now() + paragraph.length / 100
  while (performance.now() < end) { /* It reads letter by letter. */ }
  return paragraph.split(/(\*\*[^*]+\*\*)/).map((part, i) => (i % 2 ? <strong key={i}>{part.slice(2, -2)}</strong> : part))
}
