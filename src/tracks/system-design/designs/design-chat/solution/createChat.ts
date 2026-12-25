import { connect, disk, newId, since, WAIT, type Line } from './line'
import { completeUntil, hear, type Message } from './messages'

/** The conversation and its line. React only looks at it. */
export function createChat() {
  let state = { messages: JSON.parse(disk.read() || '[]') as Message[], open: false }
  let line: Line | undefined
  /** The hole that somebody is already looking after. */
  let asked: number | undefined
  const listeners = new Set<() => void>()
  const waiting = () => state.messages.filter((message) => message.state === 'Waiting')

  function set(changes: Partial<typeof state>) {
    state = { ...state, ...changes }
    disk.write(JSON.stringify(waiting()))
    for (const listener of listeners) listener()
  }

  async function catchUp(last: number) {
    asked = last
    // Without an answer, the next line asks again.
    const missed = await since(last).catch(() => [])
    set({ messages: missed.reduce(hear, state.messages) })
  }

  return {
    get: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },
    send(text: string) {
      const message = { id: newId(), text }
      set({ messages: [...state.messages, { ...message, state: 'Waiting' }] })
      if (state.open) line?.send(message)
    },
    /** Keeps a line open until you stop it. */
    start() {
      let timer: ReturnType<typeof setTimeout>
      let stopped = false
      function open() {
        line = connect({
          open() {
            set({ open: true })
            for (const { id, text } of waiting()) line?.send({ id, text })
            void catchUp(completeUntil(state.messages).last)
          },
          down(down) {
            set({ messages: hear(state.messages, down) })
            const { last, hole } = completeUntil(state.messages)
            if (hole && asked !== last) void catchUp(last)
          },
          close() {
            set({ open: false })
            if (!stopped) timer = setTimeout(open, WAIT)
          },
        })
      }
      open()
      return () => {
        stopped = true
        clearTimeout(timer)
        line?.close()
      }
    },
  }
}
