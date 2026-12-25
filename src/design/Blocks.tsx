import { lazy, Suspense, type ReactNode } from 'react'
import { isStep, type Block, type Example } from '@/lib/teaching'
import { List, Rich } from './Text'

// The editor package is large. Pages without code should not load it.
const CodeBlock = lazy(() => import('@/lab/Editor').then((m) => ({ default: m.CodeBlock })))

type BlocksProps = { items: Block[]; picture?: ReactNode; open?: Example; onRun?: (example: Example) => void }

/** Text as it appears in lessons and in answers from the AI. */
export function Blocks({ items, picture, open, onRun }: BlocksProps) {
  return (
    <div className="space-y-4">
      {items.map((block, i) => {
        if (typeof block === 'string') return <p key={i} className="max-w-prose"><Rich text={block} /></p>
        if ('picture' in block) return <div key={i}>{picture}</div>
        if ('table' in block) return <Table key={i} rows={block.table} />
        if ('list' in block) return <Points key={i} items={block.list} ordered={block.ordered} />
        if ('console' in block) return <Console key={i} lines={block.console.split('\n')} />
        const runs = 'run' in block
        const isOpen = runs && block.run === open?.run
        return (
          <div key={i} className={`max-w-prose overflow-hidden rounded-2xl border-[1.5px] bg-panel [color-scheme:var(--scheme)] transition-colors ${isOpen ? 'border-accent' : 'border-line'}`}>
            <Suspense fallback={<pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed">{runs ? block.run : block.code}</pre>}>
              <CodeBlock {...(runs ? { code: block.run } : block)} />
            </Suspense>
            {runs && onRun && (
              <a href="#side" onClick={(e) => { if (innerWidth >= 1024) e.preventDefault(); onRun(block) }} className={`flex justify-between gap-4 border-t-[1.5px] px-4 py-2 text-sm font-semibold ${isOpen ? 'border-accent text-accent' : 'border-line bg-note text-pen hover:bg-ink hover:text-canvas'}`}>
                {isOpen ? 'Open in the lab. Change it and watch' : 'Run this example'}
                <span className="font-normal opacity-80">{block.file === 'index.js' ? 'Plain JavaScript' : 'React'}</span>
              </a>
            )}
          </div>
        )
      })}
    </div>
  )
}

const Console = ({ lines }: { lines: string[] }) => (
  <div className="max-w-prose rounded-2xl border-[1.5px] border-line bg-panel px-4 py-3 font-mono text-[13px] leading-relaxed">
    <p className="text-xs text-faint">console</p>
    {lines.map((line, i) => (isStep(line) ? <p key={i} className="hand text-lg leading-snug text-accent">{line.slice(1, -1)}</p> : <p key={i} className="whitespace-pre-wrap">{line}</p>))}
  </div>
)

function Table({ rows: [head = [], ...rows] }: { rows: string[][] }) {
  return (
    <div className="max-w-prose overflow-x-auto rounded-2xl border-[1.5px] border-line text-sm">
      <table className="w-full text-left">
        <thead className="bg-raised"><tr>{head.map((cell, i) => <th key={i} scope="col" className="px-4 py-2 font-semibold">{cell}</th>)}</tr></thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t-[1.5px] border-line align-top">{row.map((cell, j) => <td key={j} className={`px-4 py-2.5 ${j ? '' : 'text-muted'}`}><Rich text={cell} /></td>)}</tr>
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
      <dl className="max-w-prose divide-y-[1.5px] divide-line border-y-[1.5px] border-line">
        {pairs.map(([item, term, text]) => (
          <div key={item} className={`py-3 ${narrow ? 'grid gap-x-5 sm:grid-cols-[11rem_minmax(0,1fr)]' : ''}`}>
            <dt className="font-bold"><span className="marker"><Rich text={term!} /></span></dt>
            <dd className="text-muted"><Rich text={text!.replace(/^[a-z]/, (letter) => letter.toUpperCase())} /></dd>
          </div>
        ))}
      </dl>
    )
  }
  if (!ordered) return <List items={items} />
  return (
    <ol className="max-w-prose list-decimal space-y-2 pl-5 marker:font-bold marker:text-accent">
      {items.map((item) => <li key={item} className="pl-1"><Rich text={item} /></li>)}
    </ol>
  )
}
