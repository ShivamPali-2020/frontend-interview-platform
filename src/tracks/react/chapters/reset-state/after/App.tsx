import { useState } from 'react'

type Customer = { id: number; name: string; order: string }

const CUSTOMERS: Customer[] = [
  { id: 1, name: 'Asha', order: 'Rajma chawal, 40 minutes late' },
  { id: 2, name: 'Farhan', order: 'Paneer thali, on time' },
  { id: 3, name: 'Ravi', order: 'Veg biryani, on time' },
]

export default function App() {
  const [customer, setCustomer] = useState(CUSTOMERS[0]!)

  return (
    <>
      <h1>Support</h1>
      <div className="row">
        {CUSTOMERS.map((c) => (
          <button key={c.id} className="quiet" aria-pressed={c.id === customer.id} onClick={() => setCustomer(c)}>
            {c.name}
          </button>
        ))}
      </div>
      <Message key={customer.id} customer={customer} />
    </>
  )
}

function Message({ customer }: { customer: Customer }) {
  const [text, setText] = useState('')
  const [voucher, setVoucher] = useState(false)
  const [sent, setSent] = useState('')

  function send() {
    setSent(`Sent to ${customer.name}: "${text}"${voucher ? ' and a voucher of ₹50' : ''}`)
    setText('')
    setVoucher(false)
  }

  return (
    <div className="card">
      <h2>{customer.name}</h2>
      <p className="muted">{customer.order}</p>
      <label>
        Message <input value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      <label>
        <input type="checkbox" checked={voucher} onChange={(e) => setVoucher(e.target.checked)} /> Voucher of ₹50
      </label>
      <button disabled={!text} onClick={send}>Send</button>
      {sent && <p className="ok">{sent}</p>}
    </div>
  )
}
