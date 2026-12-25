import { useEffect, useRef, useState } from 'react'
import { ask, type Message } from './api'
import { readEvents } from './readEvents'

export type Status = 'ready' | 'writing' | 'broken'

export function useConversation() {
  const [messages, setMessages] = useState<Message[]>([])
  const [status, setStatus] = useState<Status>('ready')
  // The answer that is being written. Everything that belongs to an older one is ignored.
  const current = useRef<AbortController | null>(null)

  useEffect(() => () => current.current?.abort(), [])

  async function answer(conversation: Message[]) {
    current.current?.abort()
    const controller = (current.current = new AbortController())
    const isCurrent = () => current.current === controller && !controller.signal.aborted
    setMessages(conversation)
    setStatus('writing')
    let text = ''
    try {
      for await (const piece of readEvents(await ask(conversation, controller.signal))) {
        if (!isCurrent()) return
        text += piece
        setMessages([...conversation, { from: 'assistant', text }])
      }
      if (isCurrent()) setStatus('ready')
    } catch {
      if (isCurrent()) setStatus('broken')
    }
  }

  return {
    messages,
    status,
    /** Puts a message at a place, and removes everything below it. */
    say: (text: string, index = messages.length) => void answer([...messages.slice(0, index), { from: 'you', text }]),
    tryAgain: () => void answer(messages.at(-1)?.from === 'assistant' ? messages.slice(0, -1) : messages),
    stop() {
      current.current?.abort()
      setStatus('ready')
    },
  }
}
