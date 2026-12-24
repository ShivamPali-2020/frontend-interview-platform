const tracked = (durations) => {
  const stats = { running: 0, peak: 0, started: [], finished: 0 }
  const tasks = durations.map((ms, i) => async () => {
    stats.started.push(i)
    stats.peak = Math.max(stats.peak, ++stats.running)
    await sleep(ms)
    stats.running--
    stats.finished++
    return i
  })
  return { stats, tasks }
}

test('runs every task without passing the limit', async () => {
  const { stats, tasks } = tracked([20, 10, 20, 10, 20])
  await runPool(tasks, 2)
  expect(stats.finished, 'finished tasks').toBe(5)
  expect(stats.peak, 'most tasks at once').toBe(2)
  expect(stats.started, 'start order').toEqual([0, 1, 2, 3, 4])
})

test('starts the next task as soon as one finishes', async () => {
  const { stats, tasks } = tracked([150, 10, 10, 10])
  const done = runPool(tasks, 2)
  await sleep(100)
  expect(stats.started.length, 'tasks started while the slow one runs').toBe(4)
  await done
})

test('empty lists, large limits and a limit of one', async () => {
  await runPool([], 3)
  const wide = tracked([5, 5])
  await runPool(wide.tasks, 10)
  expect(wide.stats.finished).toBe(2)
  expect(wide.stats.peak).toBe(2)
  const single = tracked([5, 5, 5])
  await runPool(single.tasks, 1)
  expect(single.stats.finished).toBe(3)
  expect(single.stats.peak).toBe(1)
}, { hidden: true })

test('returns results in input order, including failures', async () => {
  const results = await runPool([
    async () => { await sleep(20); return 'a' },
    async () => { throw 'corrupt' },
    async () => 'c',
  ], 2)
  expect(results, 'results').toEqual([
    { status: 'fulfilled', value: 'a' },
    { status: 'rejected', reason: 'corrupt' },
    { status: 'fulfilled', value: 'c' },
  ])
}, { stage: 2 })

test('abort rejects and starts nothing new', async () => {
  const { stats, tasks } = tracked([40, 40, 40, 40])
  const controller = new AbortController()
  const failed = rejection(runPool(tasks, 2, { signal: controller.signal }))
  await sleep(10)
  controller.abort('cancelled')
  expect(await failed, 'reason').toBe('cancelled')
  await sleep(80)
  expect(stats.started, 'started tasks').toEqual([0, 1])
}, { stage: 2 })

test('synchronous throws are failures', async () => {
  const results = await runPool([() => { throw 'sync' }, async () => 'ok'], 1)
  expect(results).toEqual([{ status: 'rejected', reason: 'sync' }, { status: 'fulfilled', value: 'ok' }])
  expect(await runPool([], 2)).toEqual([])
}, { stage: 2, hidden: true })

test('an already aborted signal starts nothing', async () => {
  const { stats, tasks } = tracked([1, 1])
  expect(await rejection(runPool(tasks, 2, { signal: AbortSignal.abort('early') }))).toBe('early')
  expect(stats.started).toEqual([])
}, { stage: 2, hidden: true })

test('tasks receive the signal, and abort does not wait for them', async () => {
  const controller = new AbortController()
  let received
  const stubborn = (...args) => { received = args; return sleep(400) }
  const start = performance.now()
  const failed = rejection(runPool([stubborn], 1, { signal: controller.signal }))
  await sleep(10)
  controller.abort('stop')
  expect(await failed).toBe('stop')
  expect(performance.now() - start).toBeAtMost(250)
  expect(received.length === 1 && received[0] === controller.signal).toBe(true)
}, { stage: 2, hidden: true })
