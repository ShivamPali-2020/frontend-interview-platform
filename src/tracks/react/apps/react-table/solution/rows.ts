import type { Invoice, Status } from './data'

export type Column = 'id' | 'customer' | 'amount' | 'status'
export type Sort = { column: Column; direction: 'ascending' | 'descending' }
export type StatusFilter = Status | 'All'

const collator = new Intl.Collator('en', { sensitivity: 'base' })

function compare(a: Invoice, b: Invoice, column: Column) {
  return column === 'amount' ? a.amount - b.amount : collator.compare(a[column], b[column])
}

export function filterAndSort(invoices: Invoice[], status: StatusFilter, sort: Sort | null) {
  const rows = invoices.filter((invoice) => status === 'All' || invoice.status === status)
  if (!sort) return rows
  // Changing the sign keeps equal rows in place. Reversing the list would not.
  const sign = sort.direction === 'ascending' ? 1 : -1
  return rows.sort((a, b) => sign * compare(a, b, sort.column))
}
