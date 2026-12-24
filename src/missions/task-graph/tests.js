const task = (log, name, ms, needs, work = () => name) => ({
  needs,
  run: async (inputs) => { log.push(`${name} start`); await sleep(ms); log.push(`${name} end`); return work(inputs) },
})

test('passes results to the tasks that need them', async () => {
  const results = await runGraph({
    total: { needs: ['price', 'tax'], run: ({ price, tax }) => price + tax },
    price: { run: async () => 100 },
    tax: { needs: ['price'], run: ({ price }) => price * 0.2 },
  })
  expect(results.total, 'total').toBe(120)
  expect(Object.keys(results).sort(), 'task names').toEqual(['price', 'tax', 'total'])
})

test('starts tasks as early as possible', async () => {
  const log = []
  await runGraph({ slow: task(log, 'slow', 80), user: task(log, 'user', 10), orders: task(log, 'orders', 10, ['user']) })
  expect(log, 'order of events').toEqual(['slow start', 'user start', 'user end', 'orders start', 'orders end', 'slow end'])
})

test('shared needs run once, and inputs hold only what was asked for', async () => {
  const log = []
  let keys
  await runGraph({
    a: task(log, 'a', 5),
    b: task(log, 'b', 5, ['a']),
    c: task(log, 'c', 5, ['a']),
    d: { needs: ['b', 'c'], run: (inputs) => { keys = Object.keys(inputs).sort() } },
  })
  expect(log.filter((l) => l === 'a start').length).toBe(1)
  expect(keys).toEqual(['b', 'c'])
  expect(await runGraph({})).toEqual({})
}, { hidden: true })

test('rejects unknown needs before running', async () => {
  let runs = 0
  const error = await rejection(runGraph({ a: { run: () => runs++ }, b: { needs: ['ghost'], run: () => runs++ } }))
  expect(String(error?.message).includes('ghost'), 'message mentions ghost').toBe(true)
  expect(runs, 'tasks run').toBe(0)
}, { stage: 2 })

test('rejects circles before running', async () => {
  let runs = 0
  const run = () => runs++
  const error = await rejection(runGraph({ free: { run }, chart: { needs: ['widget'], run }, widget: { needs: ['chart'], run } }))
  const message = String(error?.message)
  expect(message.includes('chart') && message.includes('widget'), 'message mentions both').toBe(true)
  expect(runs, 'tasks run').toBe(0)
}, { stage: 2 })

test('settle skips only what depends on the failure', async () => {
  const results = await runGraph({
    user: { run: () => 'Asha' },
    tips: { run: () => { throw 'down' } },
    panel: { needs: ['tips', 'user'], run: () => 'panel' },
    inner: { needs: ['panel'], run: () => 'inner' },
    orders: { needs: ['user'], run: async ({ user }) => `${user}'s orders` },
  }, { settle: true })
  expect(results, 'results').toEqual({
    user: { status: 'fulfilled', value: 'Asha' },
    tips: { status: 'rejected', reason: 'down' },
    panel: { status: 'skipped' },
    inner: { status: 'skipped' },
    orders: { status: 'fulfilled', value: "Asha's orders" },
  })
}, { stage: 2 })

test('fails fast and starts nothing more', async () => {
  const log = []
  const begin = performance.now()
  const failed = rejection(runGraph({
    bad: { run: async () => { await sleep(10); throw 'bad' } },
    slow: task(log, 'slow', 60),
    next: task(log, 'next', 5, ['slow']),
  }))
  expect(await failed).toBe('bad')
  expect(performance.now() - begin).toBeAtMost(50)
  await sleep(100)
  expect(log).toEqual(['slow start', 'slow end'])
}, { stage: 2, hidden: true })

test('longer circles, self needs and diamonds', async () => {
  const run = () => 1
  const long = await rejection(runGraph({ a: { needs: ['b'], run }, b: { needs: ['c'], run }, c: { needs: ['a'], run } }))
  expect(['a', 'b', 'c'].every((n) => long.message.includes(n))).toBe(true)
  expect(String((await rejection(runGraph({ me: { needs: ['me'], run } }))).message).includes('me')).toBe(true)
  expect(await runGraph({ d: { needs: ['b', 'c'], run }, b: { needs: ['a'], run }, c: { needs: ['a'], run }, a: { run } })).toEqual({ d: 1, b: 1, c: 1, a: 1 })
}, { stage: 2, hidden: true })
