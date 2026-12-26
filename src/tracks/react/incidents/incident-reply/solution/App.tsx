import { useState } from 'react'
import { Conversation } from './Conversation'
import { customers, type Customer } from './server'
import { useAnswers } from './useAnswers'

export default function App() {
  const [customer, setCustomer] = useState(customers[0]!)
  const [answers, setAnswers] = useState<Record<number, string[]>>({})
  const [drafts, setDrafts] = useState<Record<number, string>>({})
  const { waiting, answer, takeBack } = useAnswers(add)

  function add({ id }: Customer, text: string) {
    setAnswers((all) => ({ ...all, [id]: [...(all[id] ?? []), text] }))
  }

  return (
    <main className="flex min-h-screen flex-col gap-4 p-4 text-slate-900">
      <div className="flex min-h-64 flex-1 gap-4">
        <nav aria-label="Customers" className="flex w-28 shrink-0 flex-col gap-1">
          {customers.map((c) => (
            <button key={c.id} aria-current={c === customer} onClick={() => setCustomer(c)} className="rounded-xl px-3 py-2 text-left font-semibold hover:bg-slate-100 aria-[current=true]:bg-sky-100">
              {c.name}
            </button>
          ))}
        </nav>
        <Conversation
          customer={customer}
          answers={answers[customer.id] ?? []}
          draft={drafts[customer.id] ?? ''}
          onDraft={(text) => setDrafts((all) => ({ ...all, [customer.id]: text }))}
          onAnswer={(text) => answer(customer, text)}
        />
      </div>
      {waiting.map((one) => (
        <p key={String(one.timer)} className="flex items-center justify-between gap-3 rounded-xl bg-amber-100 px-4 py-2 text-sm">
          To {one.to.name}, in a moment
          <button aria-label={`Take back the answer to ${one.to.name}`} onClick={() => takeBack(one)} className="font-bold underline">Take back</button>
        </p>
      ))}
    </main>
  )
}
