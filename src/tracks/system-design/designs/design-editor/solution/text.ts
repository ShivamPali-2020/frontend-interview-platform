import type { Message } from './line'

export type Letter = Extract<Message, { type: 'insert' }>
/** Everything that this screen has heard. Both parts only grow. So it does not matter in which order something arrives, or how often. */
export type Text = { letters: ReadonlyMap<string, Letter>; removed: ReadonlySet<string> }

export const nothing: Text = { letters: new Map(), removed: new Set() }
export const hear = ({ letters, removed }: Text, message: Message): Text =>
  message.type === 'insert' ? { letters: new Map(letters).set(message.id, message), removed } : { letters, removed: new Set(removed).add(message.id) }

const numberOf = (id: string) => Number.parseInt(id)
const nextNumber = ({ letters }: Text) => Math.max(0, ...[...letters.keys()].map(numberOf)) + 1
/** The letter that stands first comes last here. For the same number, the name decides. */
const lastFirst = (a: Letter, b: Letter) => numberOf(a.id) - numberOf(b.id) || (a.id < b.id ? -1 : 1)

/** All letters in their order, also those that are gone, because others can stand after them. Who has no neighbour yet is left out. */
export function inOrder({ letters }: Text): Letter[] {
  const after = Map.groupBy(letters.values(), ({ after }) => after)
  const result: Letter[] = []
  const pile = ['']
  while (pile.length) {
    const id = pile.pop()!
    if (id) result.push(letters.get(id)!)
    // What stands right after this letter goes on top.
    pile.push(...(after.get(id) ?? []).toSorted(lastFirst).map(({ id }) => id))
  }
  return result
}
export const visible = (text: Text) => inOrder(text).filter(({ id }) => !text.removed.has(id))

/** What somebody has done to the text, as messages. The old letters and the new value are the same at both ends. */
export function changes(text: Text, value: string, person: string): Message[] {
  const old = visible(text)
  const now = [...value]
  const shorter = Math.min(old.length, now.length)
  let start = 0
  while (start < shorter && old[start]!.letter === now[start]) start++
  let end = 0
  while (end < shorter - start && old.at(-1 - end)!.letter === now.at(-1 - end)) end++

  const number = nextNumber(text)
  const names = now.slice(start, now.length - end).map((_, i) => `${number + i}-${person}`)
  return [
    ...old.slice(start, old.length - end).map(({ id }): Message => ({ type: 'remove', id })),
    ...names.map((id, i): Message => ({ type: 'insert', id, after: names[i - 1] ?? old[start - 1]?.id ?? '', letter: now[start + i]! })),
  ]
}

/** Undo is not a way back. It is a new change that does the opposite. */
export function opposite(text: Text, step: Message[], person: string): Message[] {
  const number = nextNumber(text)
  return step.flatMap((message, i): Message[] => {
    if (message.type === 'insert') return text.removed.has(message.id) ? [] : [{ type: 'remove', id: message.id }]
    // Who is gone stays gone. A new letter stands in the old place, right after the old one.
    return [{ type: 'insert', id: `${number + i}-${person}`, after: message.id, letter: text.letters.get(message.id)!.letter }]
  })
}
