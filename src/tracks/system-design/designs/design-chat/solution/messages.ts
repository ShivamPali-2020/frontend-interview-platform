import type { Down } from './line'

export type State = 'Waiting' | 'Sent' | 'Delivered'
/** Only your own messages have a state. The number comes from the server. */
export type Message = { id: string; text: string; seq?: number; state?: State }

const STATES: State[] = ['Waiting', 'Sent', 'Delivered']
/** A state never gets worse, whatever arrives late. */
const atLeast = (now: State | undefined, next: State) => now && STATES[Math.max(STATES.indexOf(now), STATES.indexOf(next))]

/** What the list looks like after the server has said something. */
export function hear(messages: Message[], down: Down): Message[] {
  const change = (changes: (message: Message) => Partial<Message>) => messages.map((message) => (message.id === down.id ? { ...message, ...changes(message) } : message))
  if (down.type === 'delivered') return change(({ state }) => ({ state: atLeast(state, 'Delivered') }))
  // An own message that comes back is confirmed, too.
  if (down.type === 'saved' || messages.some(({ id }) => id === down.id)) return change(({ state }) => ({ seq: down.seq, state: atLeast(state, 'Sent') }))
  const { id, seq, text } = down
  return [...messages, { id, seq, text }]
}

const placeOf = ({ seq = Number.MAX_SAFE_INTEGER }: Message) => seq
/** By the numbers of the server. What has no number yet stands at the end, as it was written. */
export const inOrder = (messages: Message[]) => messages.toSorted((a, b) => placeOf(a) - placeOf(b))

/** The last number before the first hole, and whether there is a hole at all. */
export function completeUntil(messages: Message[]) {
  const numbers = new Set(messages.flatMap(({ seq }) => seq ?? []))
  let last = 0
  while (numbers.has(last + 1)) last++
  return { last, hole: numbers.size > last }
}
