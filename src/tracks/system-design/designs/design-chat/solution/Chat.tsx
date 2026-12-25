import { useEffect, useState, useSyncExternalStore, type SubmitEvent } from 'react'
import { createChat } from './createChat'
import { completeUntil, inOrder } from './messages'

export function Chat() {
  const [chat] = useState(createChat)
  const { messages, open } = useSyncExternalStore(chat.subscribe, chat.get)
  const [text, setText] = useState('')
  useEffect(() => chat.start(), [chat])

  function send(event: SubmitEvent) {
    event.preventDefault()
    if (!text.trim()) return
    chat.send(text.trim())
    setText('')
  }

  return (
    <>
      {!open && <p className="mb-3 text-sm text-gray-600">Connecting…</p>}
      <ul aria-label="Messages" className="space-y-2">
        {inOrder(messages).map(({ id, text, state }) => (
          <li key={id} className={`w-fit max-w-4/5 rounded-2xl px-4 py-2 ${state ? 'ml-auto bg-green-100' : 'bg-gray-100'}`}>
            {text}
            {state && <span className="ml-3 text-sm text-gray-600">{state}</span>}
          </li>
        ))}
      </ul>
      {completeUntil(messages).hole && <p className="mt-3 text-sm text-red-700">A message is missing…</p>}
      <form onSubmit={send} className="mt-4 flex gap-2">
        <label className="sr-only" htmlFor="message">Message</label>
        <input id="message" value={text} onChange={(event) => setText(event.target.value)} className="min-w-0 flex-1 rounded-full border border-gray-400 px-4 py-2" />
        <button className="rounded-full bg-black px-4 py-2 text-white">Send</button>
      </form>
    </>
  )
}
