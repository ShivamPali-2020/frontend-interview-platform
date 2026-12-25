import { useEffect, useSyncExternalStore } from 'react'

// A model of a query library, to show the idea. Use a real one in a product.
const answers = new Map<string, unknown>()
const running = new Map<string, Promise<void>>()
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

/** Asks the server. Everyone who asks at the same time shares one request. */
export function refresh<T>(key: string, load: () => Promise<T>) {
  const request =
    running.get(key) ??
    load()
      .then((answer) => {
        answers.set(key, answer)
        listeners.forEach((listener) => listener())
      })
      .finally(() => running.delete(key))
  running.set(key, request)
  return request
}

/** Shows the last answer at once, and asks again in the background. */
export function useQuery<T>(key: string, load: () => Promise<T>) {
  useEffect(() => void refresh(key, load), [key, load])
  return useSyncExternalStore(subscribe, () => answers.get(key) as T | undefined)
}
