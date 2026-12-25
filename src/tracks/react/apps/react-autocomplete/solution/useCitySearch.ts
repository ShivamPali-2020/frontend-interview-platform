import { useEffect, useRef, useState } from 'react'
import { searchCities } from './api'

type Search = { status: 'idle' | 'loading' | 'failed' } | { status: 'done'; cities: string[] }

const DELAY = 300
const MIN_LENGTH = 2

export function useCitySearch(text: string): Search {
  const [search, setSearch] = useState<Search>({ status: 'idle' })
  const cache = useRef(new Map<string, string[]>())

  useEffect(() => {
    if (text.length < MIN_LENGTH) return setSearch({ status: 'idle' })
    const known = cache.current.get(text)
    if (known) return setSearch({ status: 'done', cities: known })

    const controller = new AbortController()
    const { signal } = controller
    const timer = setTimeout(async () => {
      setSearch({ status: 'loading' })
      try {
        const cities = await searchCities(text, signal)
        // The API might ignore the signal, so check it here as well.
        if (signal.aborted) return
        cache.current.set(text, cities)
        setSearch({ status: 'done', cities })
      } catch {
        if (!signal.aborted) setSearch({ status: 'failed' })
      }
    }, DELAY)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [text])

  return search
}
