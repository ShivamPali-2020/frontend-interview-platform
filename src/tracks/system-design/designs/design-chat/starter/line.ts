export type Up = { id: string; text: string }
/** `seq` counts all messages of this chat, without holes: 1, 2, 3, … */
export type Down =
  | { type: 'saved'; id: string; seq: number }
  | { type: 'delivered'; id: string }
  | { type: 'message'; id: string; seq: number; text: string }
export type Line = { send: (message: Up) => void; close: () => void }

/** The time until the next try, in milliseconds. */
export const WAIT = 1000

let count = 0
export const newId = () => `${Date.now()}-${++count}`

/** Survives a restart of the page. In this lab, that is only a promise. */
let text = '[]'
export const disk = { read: () => text, write: (next: string) => void (text = next) }

// A clinic that answers, behind a bad network: the line breaks, and messages get lost.
const chat: Extract<Down, { type: 'message' }>[] = []
const lost = () => Math.random() < 0.2
const soon = (ms: number) => ms * (0.5 + Math.random())
let speak: ((down: Down) => void) | undefined

function save(id: string, words: string) {
  const known = chat.find((message) => message.id === id)
  if (known) return known
  const message = { type: 'message' as const, id, seq: chat.length + 1, text: words }
  chat.push(message)
  return message
}

export function connect(on: { open: () => void; down: (down: Down) => void; close: () => void }): Line {
  let open = false
  const say = (down: Down, ms: number) => setTimeout(() => { if (open && !lost()) on.down(down) }, soon(ms))
  const timers = [
    setTimeout(() => { open = true; speak = (down) => say(down, 100); console.log('the line is open'); on.open() }, soon(800)),
    setTimeout(() => { open = false; console.log('the line is gone'); on.close() }, soon(16_000)),
  ]
  return {
    send({ id, text }) {
      if (!open) return console.log(`“${text}” fell into the lift`)
      if (lost()) return
      setTimeout(() => {
        const isNew = !chat.some((message) => message.id === id)
        say({ type: 'saved', id, seq: save(id, text).seq }, 300)
        say({ type: 'delivered', id }, 1500)
        if (isNew) setTimeout(() => speak?.(save(newId(), chat.length % 4 ? 'We have written it down.' : 'Thank you. A doctor will read this today.')), 2500)
      }, 200)
    },
    close() {
      open = false
      timers.forEach(clearTimeout)
    },
  }
}

/** All messages after this number, also your own. */
export async function since(seq: number): Promise<Down[]> {
  await new Promise((resolve) => setTimeout(resolve, soon(400)))
  return chat.slice(seq)
}
