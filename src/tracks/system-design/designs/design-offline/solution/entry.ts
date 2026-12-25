import type { Changes, Child } from './api'

export type Field = keyof Changes
export const FIELDS: Field[] = ['weight', 'phone']
/**
 * What the tablet knows about one child.
 * `server` is what the server has confirmed last, and `changes` is what it does not know yet.
 * `questions` holds the values of the clinic for all fields that both have changed.
 */
export type Entry = { server: Child; changes: Changes; questions: Changes }

const only = (changes: Changes, test: (field: Field) => boolean): Changes => Object.fromEntries(FIELDS.filter((field) => field in changes && test(field)).map((field) => [field, changes[field]]))
const isEmpty = (changes: Changes) => !Object.keys(changes).length

export const fresh = (server: Child): Entry => ({ server, changes: {}, questions: {} })
export const isWaiting = ({ changes }: Entry) => !isEmpty(changes)
/** While there is a question, nothing is sent. */
export const isReady = (entry: Entry) => isWaiting(entry) && isEmpty(entry.questions)
export const valueOf = ({ server, changes }: Entry, field: Field) => changes[field] ?? server[field]

export const change = (entry: Entry, field: Field, value: string): Entry => ({ ...entry, changes: { ...entry.changes, [field]: value } })

/** The server has saved `sent`. What somebody has changed in the meantime is not confirmed yet. */
export const confirm = (entry: Entry, sent: Changes, server: Child): Entry => ({ ...entry, server, changes: only(entry.changes, (field) => entry.changes[field] !== sent[field]) })

/** The clinic was faster. Different fields do not disturb each other. For the same one, somebody has to decide. */
export function meet(entry: Entry, clinic: Child): Entry {
  const changes = only(entry.changes, (field) => entry.changes[field] !== clinic[field])
  return { server: clinic, changes, questions: only(clinic, (field) => field in changes && clinic[field] !== entry.server[field]) }
}

export function decide(entry: Entry, field: Field, whose: 'mine' | 'theirs'): Entry {
  const others = (changes: Changes) => only(changes, (other) => other !== field)
  return { ...entry, changes: whose === 'mine' ? entry.changes : others(entry.changes), questions: others(entry.questions) }
}
