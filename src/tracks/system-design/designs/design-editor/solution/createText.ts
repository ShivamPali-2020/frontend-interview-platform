import { join, type Line, type Message } from './line'
import { changes, hear, nothing, opposite } from './text'

/** The text on the desk of one person, and the line to the others. React only looks at it. */
export function createText(person: string) {
  /** `mine` holds what this person has done, step by step. */
  let state = { text: nothing, mine: [] as Message[][] }
  let line: Line | undefined
  const listeners = new Set<() => void>()

  function take(messages: Message[], mine = state.mine) {
    state = { text: messages.reduce(hear, state.text), mine }
    for (const listener of listeners) listener()
  }
  function send(messages: Message[], mine: Message[][]) {
    take(messages, mine)
    for (const message of messages) line?.send(message)
  }

  return {
    get: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },
    write(value: string) {
      const step = changes(state.text, value, person)
      if (step.length) send(step, [...state.mine, step])
    },
    undo() {
      const step = state.mine.at(-1)
      if (!step) return
      const back = opposite(state.text, step, person)
      // A letter that comes back has a new name, and older steps have to know it.
      const names = new Map(back.flatMap((message) => (message.type === 'insert' ? [[message.after, message.id]] : [])))
      const older = state.mine.slice(0, -1).map((step) => step.map((message) => ({ ...message, id: names.get(message.id) ?? message.id })))
      send(back, older)
    },
    start() {
      line = join(person, (message) => take([message]))
      return line.leave
    },
  }
}
