import { useState, type SubmitEvent } from 'react'
import type { Message } from './api'

export function Chat() {
  const [messages, setMessages] = useState<Message[]>([])
  const [text, setText] = useState('')

  function send(event: SubmitEvent) {
    event.preventDefault()
    // TODO: ask() from ./api, and read what it sends
    setMessages([...messages, { from: 'you', text }])
  }

  return (
    <>
      <div role="log" aria-label="Conversation" className="flex-1 space-y-3 overflow-y-auto">
        {messages.map((message, index) => (
          <article key={index} aria-label={message.from === 'you' ? 'You' : 'Assistant'} className="rounded-xl bg-gray-100 px-4 py-2">
            {message.text}
          </article>
        ))}
      </div>
      <form className="mt-4 flex items-end gap-2" onSubmit={send}>
        <label className="flex flex-1 flex-col text-sm">
          Your message
          <input className="rounded-lg border border-gray-400 px-3 py-2 text-base" value={text} onChange={(event) => setText(event.target.value)} />
        </label>
        <button className="rounded-lg bg-gray-900 px-4 py-2 text-white">Send</button>
      </form>
    </>
  )
}
