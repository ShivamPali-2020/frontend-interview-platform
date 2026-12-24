const after = (ms, value) => sleep(ms).then(() => value)

test('a single call resolves with its value', async () => {
  const search = takeLatest(async (text) => `results for ${text}`)
  expect(await search('shoes')).toEqual({ status: 'done', value: 'results for shoes' })
})

test('a slow old answer is stale', async () => {
  const search = takeLatest((text, ms) => after(ms, text))
  const results = await Promise.all([search('sh', 40), search('shoes', 5)])
  expect(results, 'results').toEqual([{ status: 'stale' }, { status: 'done', value: 'shoes' }])
})

test('the newest failure rejects', async () => {
  const search = takeLatest(async () => { throw 'offline' })
  expect(await rejection(search()), 'reason').toBe('offline')
})

test('stale failures, synchronous throws and finished calls', async () => {
  const search = takeLatest(async (ok) => { await sleep(10); if (!ok) throw 'old'; return 'new' })
  expect(await Promise.all([search(false), search(true)])).toEqual([{ status: 'stale' }, { status: 'done', value: 'new' }])
  expect(await search(true)).toEqual({ status: 'done', value: 'new' })
  const broken = takeLatest(() => { throw 'sync' })
  expect(await rejection(broken())).toBe('sync')
}, { hidden: true })

test('separate functions do not affect each other', async () => {
  const fn = (v) => after(10, v)
  const a = takeLatest(fn)
  const b = takeLatest(fn)
  const results = await Promise.all([a(1), b(2)])
  expect(results.map((r) => r.status)).toEqual(['done', 'done'])
}, { hidden: true })

test('a newer call aborts the older one', async () => {
  const signals = []
  const search = takeLatest((text, signal) => { signals.push(signal); return after(20, text) })
  const first = search('a')
  search('b')
  expect(signals[0].aborted, 'first signal aborted').toBe(true)
  expect(signals[1].aborted, 'second signal aborted').toBe(false)
  expect(await first).toEqual({ status: 'stale' })
}, { stage: 2 })

test('cancel makes the running call stale', async () => {
  const search = takeLatest((text) => after(300, text))
  search.cancel()
  const call = search('a')
  search.cancel()
  const start = performance.now()
  expect(await call).toEqual({ status: 'stale' })
  expect(performance.now() - start, 'time to settle').toBeAtMost(150)
}, { stage: 2 })

test('replaced calls do not wait for work that ignores the signal', async () => {
  const search = takeLatest((ms) => after(ms))
  const old = search(400)
  search(1)
  const start = performance.now()
  expect(await old).toEqual({ status: 'stale' })
  expect(performance.now() - start).toBeAtMost(200)
}, { stage: 2, hidden: true })

test('aborts before starting, and leaves finished signals alone', async () => {
  const signals = []
  const order = []
  const search = takeLatest(async (signal) => {
    order.push(signals.at(-1)?.aborted)
    signals.push(signal)
    await sleep(5)
  })
  const first = search()
  await search()
  await first
  expect(order).toEqual([undefined, true])
  await search()
  search.cancel()
  expect(signals.map((s) => s.aborted)).toEqual([true, false, false])
}, { stage: 2, hidden: true })
