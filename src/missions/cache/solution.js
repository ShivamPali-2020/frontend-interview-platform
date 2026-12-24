function createCache(fetcher, { ttl }) {
  // key -> { promise, expiresAt }. An entry that is still loading never expires.
  const entries = new Map()

  function load(key) {
    const entry = { promise: undefined, expiresAt: Infinity }
    // An invalidated fetch no longer owns the key, so it must not touch the cache.
    const isCurrent = () => entries.get(key) === entry

    entry.promise = (async () => fetcher(key))().then(
      (value) => {
        entry.expiresAt = performance.now() + ttl
        return value
      },
      (error) => {
        if (isCurrent()) entries.delete(key)
        throw error
      },
    )
    entries.set(key, entry)
    return entry.promise
  }

  return {
    get(key) {
      const entry = entries.get(key)
      return entry && performance.now() < entry.expiresAt ? entry.promise : load(key)
    },
    invalidate(key) {
      entries.delete(key)
    },
  }
}
