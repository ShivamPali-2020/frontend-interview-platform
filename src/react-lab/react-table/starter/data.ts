export type Status = 'Open' | 'Overdue' | 'Paid'
export type Invoice = { id: string; customer: string; amount: number; status: Status }

const customers = ['Northwind', 'acme', 'Blue Bottle', 'Zenith', 'Harbour & Co', 'delta Foods', 'Ortiz Studio']
const statuses: Status[] = ['Open', 'Paid', 'Open', 'Overdue', 'Paid']

export const invoices: Invoice[] = Array.from({ length: 57 }, (_, i) => ({
  id: `INV-${String(i + 1).padStart(3, '0')}`,
  customer: customers[(i * 3) % customers.length]!,
  amount: 40 + ((i * 367) % 23) * 85,
  status: statuses[i % statuses.length]!,
}))
