function createQueryClient({ keepTime = 5 * 60_000 } = {}) {
  const queries = new Map()

  /** The same text for the same content, whatever the order of properties. */
  function hash(value) {
    return JSON.stringify(value, (_key, part) =>
      part && typeof part === 'object' && !Array.isArray(part)
        ? Object.fromEntries(Object.entries(part).sort(([a], [b]) => (a < b ? -1 : 1)))
        : part,
    )
  }

  function find(key) {
    const id = hash(key)
    let query = queries.get(id)
    if (!query) {
      query = {
        id,
        key,
        result: { status: 'pending', data: undefined, error: undefined, isFetching: false },
        watchers: new Set(),
        loadedAt: -Infinity,
        load: undefined, // from the latest watcher
        running: undefined, // AbortController of the current load
        forgetTimer: undefined,
      }
      queries.set(id, query)
    }
    return query
  }

  function change(query, changes) {
    query.result = { ...query.result, ...changes }
    for (const watcher of [...query.watchers]) {
      if (query.watchers.has(watcher)) watcher.onChange?.(query.result)
    }
  }

  function succeed(query, data) {
    query.loadedAt = Date.now()
    const same = hash(data) === hash(query.result.data)
    change(query, { status: 'success', data: same ? query.result.data : data, error: undefined, isFetching: false })
  }

  async function fetch(query) {
    cancel(query)
    const { signal } = (query.running = new AbortController())
    if (!query.result.isFetching) change(query, { isFetching: true })
    try {
      const data = await query.load({ signal })
      if (signal.aborted) return
      query.running = undefined
      succeed(query, data)
    } catch (error) {
      if (signal.aborted) return
      query.running = undefined
      change(query, { status: 'error', error, isFetching: false })
    }
  }

  /** From here on, the answer of a running load no longer matters. */
  function cancel(query) {
    query.running?.abort()
    query.running = undefined
  }

  function forgetLater(query) {
    clearTimeout(query.forgetTimer)
    if (query.watchers.size || keepTime === Infinity) return
    query.forgetTimer = setTimeout(() => queries.delete(query.id), keepTime)
  }

  return {
    watch({ key, load, staleTime = 0 }, onChange) {
      const query = find(key)
      clearTimeout(query.forgetTimer)
      query.load = load

      const fresh = query.result.status === 'success' && Date.now() - query.loadedAt < staleTime
      if (!fresh && !query.running) fetch(query)

      const watcher = { onChange }
      query.watchers.add(watcher)
      return {
        get result() {
          return query.result
        },
        stop() {
          if (!query.watchers.delete(watcher) || query.watchers.size) return
          if (query.running) {
            cancel(query)
            change(query, { isFetching: false })
          }
          forgetLater(query)
        },
      }
    },

    invalidate(start) {
      for (const query of [...queries.values()]) {
        if (!start.every((part, i) => i < query.key.length && hash(part) === hash(query.key[i]))) continue
        query.loadedAt = -Infinity
        if (query.watchers.size) fetch(query)
      }
    },

    getData: (key) => queries.get(hash(key))?.result.data,

    setData(key, next) {
      const query = find(key)
      cancel(query)
      succeed(query, typeof next === 'function' ? next(query.result.data) : next)
      forgetLater(query)
    },
  }
}
