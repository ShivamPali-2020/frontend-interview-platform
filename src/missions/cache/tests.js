const counter = (work = async (key) => `product ${key}`) => {
  const calls = []
  return { calls, fetcher: (key) => { calls.push(key); return work(key, calls.length) } }
}

test('answers repeat requests from the cache', async () => {
  const { calls, fetcher } = counter()
  const cache = createCache(fetcher, { ttl: 500 })
  expect(await cache.get(42)).toBe('product 42')
  expect(await cache.get(42)).toBe('product 42')
  expect(calls, 'fetched keys').toEqual([42])
})

test('fetches again after the value expires', async () => {
  const { calls, fetcher } = counter(async (_key, n) => n)
  const cache = createCache(fetcher, { ttl: 30 })
  await cache.get('a')
  await sleep(60)
  expect(await cache.get('a')).toBe(2)
  expect(calls.length, 'fetch count').toBe(2)
})

test('empty values and key identity', async () => {
  for (const value of [undefined, null, 0, false]) {
    const { calls, fetcher } = counter(async () => value)
    const cache = createCache(fetcher, { ttl: 500 })
    await cache.get('a')
    expect(await cache.get('a')).toBe(value)
    expect(calls.length).toBe(1)
  }
  const { calls, fetcher } = counter()
  const cache = createCache(fetcher, { ttl: 500 })
  await cache.get(1); await cache.get('1')
  expect(calls).toEqual([1, '1'])
}, { hidden: true })

test('freshness starts when the value arrives', async () => {
  const { calls, fetcher } = counter(async () => { await sleep(120); return 'x' })
  const cache = createCache(fetcher, { ttl: 100 })
  await cache.get('a')
  await cache.get('a')
  expect(calls.length).toBe(1)
}, { hidden: true })

test('shares one fetch between simultaneous requests', async () => {
  const { calls, fetcher } = counter(async () => { await sleep(10); return 'x' })
  const cache = createCache(fetcher, { ttl: 500 })
  expect(await Promise.all([cache.get('a'), cache.get('a'), cache.get('a')])).toEqual(['x', 'x', 'x'])
  expect(calls.length, 'fetch count').toBe(1)
}, { stage: 2 })

test('does not remember failures', async () => {
  const { fetcher } = counter(async (_key, n) => { if (n === 1) throw 'down'; return 'recovered' })
  const cache = createCache(fetcher, { ttl: 500 })
  const errors = await Promise.all([rejection(cache.get('a')), rejection(cache.get('a'))])
  expect(errors, 'shared errors').toEqual(['down', 'down'])
  expect(await cache.get('a')).toBe('recovered')
}, { stage: 2 })

test('invalidate forces a new fetch', async () => {
  const { fetcher } = counter(async (_key, n) => n)
  const cache = createCache(fetcher, { ttl: 500 })
  await cache.get('a')
  cache.invalidate('a')
  expect(await cache.get('a')).toBe(2)
}, { stage: 2 })

test('a synchronous throw becomes a rejection', async () => {
  const cache = createCache(() => { throw 'sync' }, { ttl: 500 })
  let promise
  try { promise = cache.get('a') } catch { throw new Error('get threw') }
  expect(await rejection(promise)).toBe('sync')
}, { stage: 2, hidden: true })

test('an old success cannot replace newer data', async () => {
  const { calls, fetcher } = counter(async (_key, n) => { await sleep(n === 1 ? 50 : 5); return n })
  const cache = createCache(fetcher, { ttl: 500 })
  const old = cache.get('a')
  cache.invalidate('a')
  expect(await cache.get('a')).toBe(2)
  expect(await old).toBe(1)
  expect(await cache.get('a')).toBe(2)
  expect(calls.length).toBe(2)
}, { stage: 2, hidden: true })

test('an old fetch leaves an invalidated key empty', async () => {
  const { fetcher } = counter(async (_key, n) => { await sleep(10); return n })
  const cache = createCache(fetcher, { ttl: 500 })
  const old = cache.get('a')
  cache.invalidate('a')
  await old
  expect(await cache.get('a')).toBe(2)
}, { stage: 2, hidden: true })

test('an old failure cannot remove newer data', async () => {
  const { calls, fetcher } = counter(async (_key, n) => { await sleep(n === 1 ? 30 : 5); if (n === 1) throw 'old'; return n })
  const cache = createCache(fetcher, { ttl: 500 })
  const old = rejection(cache.get('a'))
  cache.invalidate('a')
  await cache.get('a')
  expect(await old).toBe('old')
  expect(await cache.get('a')).toBe(2)
  expect(calls.length).toBe(2)
}, { stage: 2, hidden: true })
