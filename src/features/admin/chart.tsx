import { useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import { scaleOf, type Row } from './numbers'

export type Series = { name: string; bar: string }
/** `parts` stand on each other, the first one at the bottom. `tick` is what the axis says below it. */
export type Column = { name: string; tick?: string; parts: number[] }

const all = ({ parts }: Column) => parts.reduce((sum, part) => sum + part, 0)

/** Columns over time. Point at one, or use the arrow keys, and it says its numbers. All of them are in the table, too. */
export function Columns({ label, columns, series, quiet, className = 'h-56' }: { label: string; columns: Column[]; series: Series[]; /** Only this column has the full colour. */ quiet?: (column: Column) => boolean; className?: string }) {
  const [at, setAt] = useState<number>()
  const { top, lines } = scaleOf(Math.max(...columns.map(all)))
  const chosen = at === undefined ? undefined : columns[at]
  function move(event: KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (!step) return
    event.preventDefault()
    setAt((now) => Math.min(columns.length - 1, Math.max(0, now === undefined ? columns.length - 1 : now + step)))
  }

  return (
    <figure>
      {series.length > 1 && <Legend series={series} />}
      <div role="img" aria-label={`${label}. The table below has every number.`} tabIndex={0} onKeyDown={move} onBlur={() => setAt(undefined)} onPointerLeave={() => setAt(undefined)} className={`relative ml-9 ${className}`}>
        {[0, ...lines].map((line) => (
          <span key={line} aria-hidden className={`absolute inset-x-0 border-t ${line ? 'border-line' : 'border-faint'}`} style={{ bottom: `${(line / top) * 100}%` }}>
            <span className="absolute right-full -translate-y-1/2 pr-2 text-xs text-muted tabular-nums">{line.toLocaleString('en')}</span>
          </span>
        ))}
        <div aria-hidden className="absolute inset-0 flex items-end">
          {columns.map((column, i) => (
            <span key={column.name} className="group flex h-full min-w-0 flex-1 items-end justify-center" onPointerEnter={() => setAt(i)}>
              <span className={`raise flex w-[72%] max-w-6 flex-col-reverse gap-0.5 transition-opacity ${at !== undefined && at !== i ? 'opacity-45' : ''}`} style={{ height: `${(all(column) / top) * 100}%`, '--i': i } as CSSProperties}>
                {column.parts.map((part, n) => part > 0 && <i key={n} className={`min-h-0.5 last:rounded-t-[4px] ${quiet?.(column) ? 'bg-line' : series[n]!.bar}`} style={{ flexGrow: part }} />)}
              </span>
            </span>
          ))}
        </div>
        {chosen && (
          <div className="sheet pointer-events-none absolute bottom-[calc(100%-1.5rem)] z-10 w-max -translate-x-1/2 px-3.5 py-2 text-sm shadow-lg" style={{ left: `clamp(4.5rem, ${((at! + 0.5) / columns.length) * 100}%, calc(100% - 4.5rem))` }}>
            {series.map(({ name, bar }, n) => <p key={name} className="flex items-center gap-2"><i className={`h-0.5 w-3.5 ${bar}`} /><b className="tabular-nums">{chosen.parts[n]!.toLocaleString('en')}</b><span className="text-muted">{name}</span></p>)}
            <p className="mt-0.5 text-muted">{chosen.name}</p>
          </div>
        )}
      </div>
      {/* On the smallest phones, there is only room for every second word. */}
      <div aria-hidden className="mt-1.5 ml-9 flex text-xs text-muted">{columns.map(({ name, tick }) => <span key={name} className="flex w-0 flex-1 justify-center whitespace-nowrap max-[24.3rem]:nth-last-[even]:invisible">{tick}</span>)}</div>
      <Table head={['', ...series.map(({ name }) => name)]} rows={columns.map(({ name, parts }) => [name, ...parts])} />
    </figure>
  )
}

const Legend = ({ series }: { series: Series[] }) => (
  <figcaption className="mb-6 flex flex-wrap gap-x-5 gap-y-1 text-sm">
    {series.map(({ name, bar }) => <span key={name} className="flex items-center gap-2"><i aria-hidden className={`size-3 rounded-[3px] ${bar}`} />{name}</span>)}
  </figcaption>
)

const Table = ({ head, rows }: { head: string[]; rows: (string | number)[][] }) => (
  <details className="mt-3 text-sm">
    <summary className="w-fit text-muted hover:text-ink">As a table</summary>
    <div className="mt-2 max-h-64 overflow-y-auto">
      <table className="w-full text-left tabular-nums">
        <thead className="sticky top-0 bg-canvas"><tr>{head.map((name) => <th key={name} className="py-1 pr-4 font-semibold first-letter:uppercase">{name}</th>)}</tr></thead>
        <tbody>{rows.map((cells) => <tr key={cells[0]} className="border-t border-line">{cells.map((cell, i) => <td key={i} className="py-1 pr-4">{typeof cell === 'number' ? cell.toLocaleString('en') : cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
  </details>
)

/** Names with a bar and their number, the largest first. `of` is what the bars are measured against, or else the largest one. */
export const Bars = ({ rows, of = Math.max(1, ...rows.map(({ count }) => count)), show = (row) => row.name, say = (row) => row.count.toLocaleString('en'), bar = 'bg-back' }: { rows: Row[]; of?: number; show?: (row: Row) => ReactNode; say?: (row: Row) => string; bar?: string }) => (
  <ul className="space-y-3 text-[0.94rem]">
    {rows.map((row, i) => (
      <li key={row.name}>
        <p className="flex items-baseline justify-between gap-4"><span className="min-w-0 truncate">{show(row)}</span><span className="shrink-0 font-semibold tabular-nums">{say(row)}</span></p>
        <span aria-hidden className="mt-1 block h-2 rounded-r-[4px] bg-raised"><i className={`widen block h-full rounded-r-[4px] ${bar}`} style={{ width: `${(row.count / of) * 100}%`, '--i': i } as CSSProperties} /></span>
      </li>
    ))}
  </ul>
)
