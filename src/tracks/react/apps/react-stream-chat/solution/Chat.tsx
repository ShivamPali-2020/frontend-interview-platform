import { useLayoutEffect, useRef, useState, type SubmitEvent } from 'react'
import { useConversation } from './useConversation'

const NEAR = 40

export function Chat() {
  const { messages, status, say, tryAgain, stop } = useConversation()
  const [text, setText] = useState('')
  const [editing, setEditing] = useState<number | null>(null)
  const log = useRef<HTMLDivElement>(null)
  const atEnd = useRef(true)

  useLayoutEffect(() => {
    if (atEnd.current && log.current) log.current.scrollTop = log.current.scrollHeight
  }, [messages])

  function finish() {
    setText('')
    setEditing(null)
  }

  function send(event: SubmitEvent) {
    event.preventDefault()
    if (!text.trim()) return
    say(text.trim(), editing ?? undefined)
    finish()
  }

  const writing = status === 'writing'
  const button = 'rounded-lg border border-gray-400 px-4 py-2'

  return (
    <>
      <div
        ref={log}
        role="log"
        aria-label="Conversation"
        className="flex-1 space-y-3 overflow-y-auto"
        onScroll={({ currentTarget: { scrollHeight, scrollTop, clientHeight } }) => void (atEnd.current = scrollHeight - scrollTop - clientHeight <= NEAR)}
      >
        {messages.map((message, index) => (
          <article key={index} aria-label={message.from === 'you' ? 'You' : 'Assistant'} className="flex gap-2 rounded-xl bg-gray-100 px-4 py-2">
            <p className="flex-1 whitespace-pre-wrap">{message.text}</p>
            {message.from === 'you' && (
              <button
                aria-label={`Edit: ${message.text}`}
                className="text-sm text-gray-500"
                onClick={() => {
                  setEditing(index)
                  setText(message.text)
                }}
              >
                ✎
              </button>
            )}
          </article>
        ))}
      </div>
      {status === 'broken' && (
        <div className="mt-3 flex items-center gap-3">
          <p role="alert" className="text-red-700">The answer broke off</p>
          <button className={button} onClick={tryAgain}>Try again</button>
        </div>
      )}
      <form className="mt-4 flex items-end gap-2" onSubmit={send}>
        <label className="flex flex-1 flex-col text-sm">
          Your message
          <input className="rounded-lg border border-gray-400 px-3 py-2 text-base" value={text} onChange={(event) => setText(event.target.value)} />
        </label>
        {editing !== null && <button type="button" className={button} onClick={finish}>Cancel</button>}
        {writing && <button type="button" className={button} onClick={stop}>Stop</button>}
        {(!writing || editing !== null) && <button className="rounded-lg bg-gray-900 px-4 py-2 text-white">{editing === null ? 'Send' : 'Send again'}</button>}
      </form>
    </>
  )
}
