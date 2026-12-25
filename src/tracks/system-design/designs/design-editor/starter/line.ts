/**
 * One letter was written, or one was taken away. `id` is the name of the letter, for example `16-Meera`.
 * `after` is the name of the letter before it, and empty at the beginning of the text.
 */
export type Message =
  | { type: 'insert'; id: string; after: string; letter: string }
  | { type: 'remove'; id: string }
export type Line = { send: (message: Message) => void; leave: () => void }

const log: Message[] = [...'Rain stops play'].map((letter, i) => ({ type: 'insert', id: `${i + 1}-desk`, after: i ? `${i}-desk` : '', letter }))
const desks = new Map<string, (message: Message) => void>()
const soon = () => 300 + Math.random() * 1700

/**
 * At once, you hear everything that has been written so far. Afterwards, you hear what the others write.
 * Their messages can come late, in another order, and twice.
 */
export function join(person: string, hear: (message: Message) => void): Line {
  for (const message of log) hear(message)
  desks.set(person, hear)
  return {
    send(message) {
      log.push(message)
      for (const other of desks.keys()) {
        if (other === person) continue
        const deliver = () => desks.get(other)?.(message)
        setTimeout(deliver, soon())
        if (Math.random() < 0.1) setTimeout(deliver, soon())
      }
    },
    leave: () => void desks.delete(person),
  }
}
