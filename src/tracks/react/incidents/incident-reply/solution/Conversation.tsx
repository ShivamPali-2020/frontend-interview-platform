import type { FormEvent } from 'react'
import type { Customer } from './server'

type ConversationProps = { customer: Customer; answers: string[]; draft: string; onDraft: (text: string) => void; onAnswer: (text: string) => void }

export function Conversation({ customer, answers, draft, onDraft, onAnswer }: ConversationProps) {
  function submit(event: FormEvent) {
    event.preventDefault()
    if (!draft.trim()) return
    onAnswer(draft)
    onDraft('')
  }

  return (
    <section aria-label={`Conversation with ${customer.name}`} className="flex min-w-0 flex-1 flex-col gap-3">
      <h2 className="text-lg font-bold">{customer.name}</h2>
      {customer.messages.map((text) => <p key={text} className="w-fit max-w-[85%] rounded-2xl rounded-tl-sm bg-slate-100 px-4 py-2">{text}</p>)}
      {answers.map((text, i) => <p key={i} className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-sky-600 px-4 py-2 text-white">{text}</p>)}
      <form onSubmit={submit} className="mt-auto flex gap-2 pt-3">
        <input aria-label="Your answer" value={draft} onChange={(e) => onDraft(e.target.value)} className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2" />
        <button className="rounded-xl bg-slate-900 px-4 font-semibold text-white">Send</button>
      </form>
    </section>
  )
}
