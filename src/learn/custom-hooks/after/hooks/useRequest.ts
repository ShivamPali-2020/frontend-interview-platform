import { useEffect, useState } from 'react'

type Request<T> = { status: 'loading' } | { status: 'failed' } | { status: 'done'; data: T }

/** Loads data for `key` and forgets answers for older keys. `load` must be a stable function. */
export function useRequest<T>(load: (key: string) => Promise<T>, key: string): Request<T> {
  const [result, setResult] = useState<{ key: string; request: Request<T> }>()

  useEffect(() => {
    let ignore = false
    load(key).then(
      (data) => {
        if (!ignore) setResult({ key, request: { status: 'done', data } })
      },
      () => {
        if (!ignore) setResult({ key, request: { status: 'failed' } })
      },
    )
    return () => {
      ignore = true
    }
  }, [load, key])

  // A result for another key counts as "still loading", so nothing has to be reset.
  return result?.key === key ? result.request : { status: 'loading' }
}
