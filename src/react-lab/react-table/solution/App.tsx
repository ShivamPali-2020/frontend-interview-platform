import { useState } from 'react'
import { invoices as initialInvoices } from './data'
import { filterAndSort, type Column, type Sort, type StatusFilter } from './rows'

const PAGE_SIZE = 10
const COLUMNS: [Column, string][] = [['id', 'Invoice'], ['customer', 'Customer'], ['amount', 'Amount'], ['status', 'Status']]
const button = 'rounded border border-gray-400 px-3 py-1 disabled:opacity-40'

export default function App() {
  const [invoices, setInvoices] = useState(initialInvoices)
  const [status, setStatus] = useState<StatusFilter>('All')
  const [sort, setSort] = useState<Sort | null>(null)
  const [wantedPage, setPage] = useState(1)
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set())

  const rows = filterAndSort(invoices, status, sort)
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const page = Math.min(wantedPage, pageCount)
  const pageRows = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const selectedHere = pageRows.filter((row) => selected.has(row.id)).length
  const allSelected = pageRows.length > 0 && selectedHere === pageRows.length

  function sortBy(column: Column) {
    const again = sort?.column === column && sort.direction === 'ascending'
    setSort({ column, direction: again ? 'descending' : 'ascending' })
    setPage(1)
  }

  function select(ids: string[], on: boolean) {
    const next = new Set(selected)
    for (const id of ids) on ? next.add(id) : next.delete(id)
    setSelected(next)
  }

  function markPaid() {
    setInvoices(invoices.map((invoice) => (selected.has(invoice.id) ? { ...invoice, status: 'Paid' } : invoice)))
    setSelected(new Set())
  }

  return (
    <main className="p-6">
      <h1 className="mb-4 text-2xl font-semibold">Invoices</h1>
      <div className="mb-3 flex flex-wrap items-center gap-4">
        <label>
          Status{' '}
          <select
            className="rounded border border-gray-400 px-2 py-1"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as StatusFilter)
              setPage(1)
              setSelected(new Set())
            }}
          >
            {['All', 'Open', 'Overdue', 'Paid'].map((name) => <option key={name}>{name}</option>)}
          </select>
        </label>
        <span role="status">{`${selected.size} selected`}</span>
        <button className={button} disabled={!selected.size} onClick={markPaid}>Mark as paid</button>
      </div>

      <table className="w-full text-left">
        <thead className="border-b border-gray-300">
          <tr>
            <td className="w-8">
              <input
                type="checkbox"
                aria-label="Select page"
                checked={allSelected}
                // There is no HTML attribute for this state, only a property.
                ref={(box) => void (box && (box.indeterminate = selectedHere > 0 && !allSelected))}
                onChange={() => select(pageRows.map((row) => row.id), !allSelected)}
              />
            </td>
            {COLUMNS.map(([column, label]) => (
              <th key={column} scope="col" aria-sort={sort?.column === column ? sort.direction : 'none'}>
                <button className="py-1 font-semibold" onClick={() => sortBy(column)}>
                  {label}
                  {sort?.column === column && <span aria-hidden>{sort.direction === 'ascending' ? ' ↑' : ' ↓'}</span>}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {pageRows.map((row) => (
            <tr key={row.id} className="border-b border-gray-100">
              <td>
                <input type="checkbox" aria-label={`Select ${row.id}`} checked={selected.has(row.id)} onChange={(event) => select([row.id], event.target.checked)} />
              </td>
              <th scope="row" className="py-1 font-normal">{row.id}</th>
              <td>{row.customer}</td>
              <td>€{row.amount}</td>
              <td>{row.status}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <nav aria-label="Pages" className="mt-4 flex items-center gap-3">
        <button className={button} disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
        <span>{`Page ${page} of ${pageCount}`}</span>
        <button className={button} disabled={page === pageCount} onClick={() => setPage(page + 1)}>Next</button>
      </nav>
    </main>
  )
}
