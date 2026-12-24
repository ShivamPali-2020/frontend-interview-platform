import { invoices } from './data'

export default function App() {
  return (
    <main className="p-6">
      <h1 className="mb-4 text-2xl font-semibold">Invoices</h1>
      <table className="w-full text-left">
        <thead className="border-b border-gray-300">
          <tr>
            <th scope="col">Invoice</th>
            <th scope="col">Customer</th>
            <th scope="col">Amount</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>
          {/* TODO: sorting and pages */}
          {invoices.map((invoice) => (
            <tr key={invoice.id}>
              <th scope="row" className="py-1 font-normal">{invoice.id}</th>
              <td>{invoice.customer}</td>
              <td>€{invoice.amount}</td>
              <td>{invoice.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  )
}
