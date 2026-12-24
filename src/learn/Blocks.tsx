import { lazy, Suspense } from 'react'
import { List, Rich } from '../Case'
import type { Block, Example } from './teaching'
import { Picture, type Visual } from './visuals'

// The editor package is large. Pages without code should not load it.
const CodeBlock = lazy(() => import('../Editor').then((m) => ({ default: m.CodeBlock })))

type BlocksProps = { items: Block[]; visual?: Visual; open?: Example; onRun?: (example: Example) => void }

/** Text as it appears in lessons and in answers from the AI. */
export function Blocks({ items, visual, open, onRun }: BlocksProps) {
  return (
    <div className="space-y-4">
      {items.map((block, i) => {
        if (typeof block === 'string') return <p key={i} className="max-w-prose"><Rich text={block} /></p>
        if ('picture' in block) return visual && <Picture key={i} visual={visual} />
        if ('table' in block) return <Table key={i} rows={block.table} />
        if ('list' in block) return <Points key={i} items={block.list} ordered={block.ordered} />
        const runs = 'run' in block
        const isOpen = runs && block.run === open?.run
        return (
          <div key={i} className={`max-w-prose overflow-hidden rounded-xl border bg-panel transition-colors ${isOpen ? 'border-accent' : 'border-line'}`}>
            <Suspense fallback={<pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed">{runs ? block.run : block.code}</pre>}>
              <CodeBlock code={runs ? block.run : block.code} />
            </Suspense>
            {runs && onRun && (
              <a href="#side" onClick={(e) => { if (innerWidth >= 1024) e.preventDefault(); onRun(block) }} className="flex justify-between gap-4 border-t border-line px-4 py-2 text-sm text-accent hover:bg-accent/10">
                {isOpen ? 'Open in the lab. Change it and watch' : 'Run this example'}
                <span className="text-faint">{block.file === 'index.js' ? 'Plain JavaScript' : 'React'}</span>
              </a>
            )}
          </div>
        )
      })}
    </div>
  )
}

function Table({ rows: [head = [], ...rows] }: { rows: string[][] }) {
  return (
    <div className="max-w-prose overflow-x-auto rounded-xl border border-line text-sm">
      <table className="w-full text-left">
        <thead className="bg-raised text-muted"><tr>{head.map((cell, i) => <th key={i} scope="col" className="px-4 py-2 font-medium">{cell}</th>)}</tr></thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t border-line align-top">{row.map((cell, j) => <td key={j} className={`px-4 py-2.5 ${j ? '' : 'text-muted'}`}><Rich text={cell} /></td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** A list. If every item starts with a bold term, the terms become labels. */
function Points({ items, ordered }: { items: string[]; ordered?: boolean }) {
  const pairs = items.map((item) => /^\*\*(.+?)[:.]?\*\*[:.]?\s+(.+)$/.exec(item))
  if (pairs.every((pair) => pair !== null)) {
    const narrow = pairs.every(([, term]) => term!.length < 27)
    return (
      <dl className="max-w-prose divide-y divide-line border-y border-line">
        {pairs.map(([item, term, text]) => (
          <div key={item} className={`py-3 ${narrow ? 'grid gap-x-5 sm:grid-cols-[11rem_minmax(0,1fr)]' : ''}`}>
            <dt className="font-medium"><Rich text={term!} /></dt>
            <dd className="text-muted"><Rich text={text!.replace(/^[a-z]/, (letter) => letter.toUpperCase())} /></dd>
          </div>
        ))}
      </dl>
    )
  }
  if (!ordered) return <List items={items} />
  return (
    <ol className="max-w-prose list-decimal space-y-2 pl-5 marker:text-accent">
      {items.map((item) => <li key={item} className="pl-1"><Rich text={item} /></li>)}
    </ol>
  )
}
