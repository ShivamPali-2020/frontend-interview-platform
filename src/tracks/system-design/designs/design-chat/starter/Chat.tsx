import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { connect, newId, type Line } from './line'

export function Chat() {
  const [messages, setMessages] = useState<{ id: string; text: string; mine: boolean }[]>([])
  const [text, setText] = useState('')
  const line = useRef<Line>(null)

  useEffect(() => {
    line.current = connect({
      open() {},
      down(down) {
        if (down.type === 'message') setMessages((all) => [...all, { id: down.id, text: down.text, mine: false }])
      },
      // TODO: nobody opens it again.
      close() {},
    })
    return () => line.current?.close()
  }, [])

  function send(event: SubmitEvent) {
    event.preventDefault()
    const message = { id: newId(), text }
    // TODO: it says "Sent", whatever happens now.
    line.current?.send(message)
    setMessages((all) => [...all, { ...message, mine: true }])
    setText('')
  }

  return (
    <>
      <ul aria-label="Messages" className="space-y-2">
        {messages.map(({ id, text, mine }) => (
          <li key={id} className={`w-fit max-w-4/5 rounded-2xl px-4 py-2 ${mine ? 'ml-auto bg-green-100' : 'bg-gray-100'}`}>
            {text}
            {mine && <span className="ml-3 text-sm text-gray-600">Sent</span>}
          </li>
        ))}
      </ul>
      <form onSubmit={send} className="mt-4 flex gap-2">
        <label className="sr-only" htmlFor="message">Message</label>
        <input id="message" value={text} onChange={(event) => setText(event.target.value)} className="min-w-0 flex-1 rounded-full border border-gray-400 px-4 py-2" />
        <button className="rounded-full bg-black px-4 py-2 text-white">Send</button>
      </form>
    </>
  )
}
