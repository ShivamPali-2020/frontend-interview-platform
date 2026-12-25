import { Conflict, disk, load, onOnline, save } from './api'
import { change, confirm, decide, fresh, isReady, isWaiting, meet, type Entry, type Field } from './entry'

/** The children on the tablet, and the way to the server. React only looks at it. */
export function createStore() {
  let entries: Entry[] = JSON.parse(disk.read() || '[]')
  const sending = new Set<string>()
  /** How often the network has come back. */
  let returns = 0
  const listeners = new Set<() => void>()

  function set(next: Entry[]) {
    entries = next
    disk.write(JSON.stringify(entries))
    for (const listener of listeners) listener()
  }
  const find = (id: string) => entries.find(({ server }) => server.id === id)
  const update = (id: string, next: (entry: Entry) => Entry) => set(entries.map((entry) => (entry.server.id === id ? next(entry) : entry)))

  /** One request at a time for each child. Afterwards it looks whether there is something new. */
  async function send(id: string) {
    const entry = find(id)
    if (!entry || !isReady(entry) || sending.has(id)) return
    sending.add(id)
    const { changes, server } = entry
    const before = returns
    let goesOn = true
    try {
      const saved = await save(id, changes, server.version)
      update(id, (entry) => confirm(entry, changes, saved))
    } catch (error) {
      if (error instanceof Conflict) update(id, (entry) => meet(entry, error.child))
      // Without a network, `onOnline` says when to go on. Perhaps it has done that while this request was still failing.
      else goesOn = returns > before
    }
    sending.delete(id)
    if (goesOn) void send(id)
  }

  async function sync() {
    returns++
    for (const { server } of entries) void send(server.id)
    const children = await load().catch(() => [])
    if (!children.length) return
    // What waits here stays as it is. An answer that was on its way for a long time can be older than what we know.
    set(children.map((child) => {
      const known = find(child.id)
      return known && (isWaiting(known) || known.server.version >= child.version) ? known : fresh(child)
    }))
  }

  return {
    get: () => entries,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },
    change(id: string, field: Field, value: string) {
      update(id, (entry) => change(entry, field, value))
      void send(id)
    },
    decide(id: string, field: Field, whose: 'mine' | 'theirs') {
      update(id, (entry) => decide(entry, field, whose))
      void send(id)
    },
    start() {
      void sync()
      return onOnline(sync)
    },
  }
}
