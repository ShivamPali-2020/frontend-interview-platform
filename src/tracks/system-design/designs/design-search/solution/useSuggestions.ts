import { useEffect, useReducer, useState } from 'react'
import { suggest } from './api'
import { createMemory } from './memory'

const PAUSE = 200
const memory = createMemory()

/** The list follows from the letters and the memory. So a late answer can never change it. */
export function useSuggestions(text: string) {
  const question = text.trim().toLowerCase()
  const [, look] = useReducer((n: number) => n + 1, 0)
  const [failed, setFailed] = useState<string>()
  // Somebody types on: the next failure is a new one.
  if (failed !== undefined && failed !== question) setFailed(undefined)

  const known = question ? memory.recall(question) : undefined
  const ask = question !== '' && !known?.fresh

  useEffect(() => {
    if (!ask) return
    const timer = setTimeout(async () => {
      try {
        memory.keep(question, await suggest(question))
        look()
      } catch {
        setFailed(question)
      }
    }, PAUSE)
    return () => clearTimeout(timer)
  }, [question, ask])

  return { items: known?.items, failed: !known && failed === question, searching: ask && !known && failed !== question }
}
