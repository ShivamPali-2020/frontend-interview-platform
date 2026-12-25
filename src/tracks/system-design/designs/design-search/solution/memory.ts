import { FRESH_FOR, type Answer } from './api'

/** Answers by their question. */
export function createMemory() {
  const kept = new Map<string, Answer & { at: number }>()
  return {
    keep(question: string, answer: Answer) {
      kept.set(question, { ...answer, at: Date.now() })
    },
    /** What is known about a question: its own answer, or a part of the complete answer to a shorter one. */
    recall(question: string) {
      for (let length = question.length; length > 0; length--) {
        const known = kept.get(question.slice(0, length))
        if (!known || (length < question.length && !known.complete)) continue
        return {
          items: known.items.filter(({ name }) => name.toLowerCase().startsWith(question)),
          fresh: Date.now() - known.at < FRESH_FOR,
        }
      }
    },
  }
}
