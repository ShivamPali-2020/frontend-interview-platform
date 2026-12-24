const recorder = (work = async () => {}) => {
  const batches = []
  return { batches, send: (events) => { batches.push([...events]); return work(events, batches.length) } }
}

test('sends a full batch immediately', () => {
  const { batches, send } = recorder()
  const { track } = createTracker({ send, maxBatch: 3, maxWait: 50 })
  track('a'); track('b')
  expect(batches, 'before the batch is full').toEqual([])
  track('c')
  expect(batches, 'after the batch is full').toEqual([['a', 'b', 'c']])
})

test('sends a partial batch after the wait', async () => {
  const { batches, send } = recorder()
  const { track } = createTracker({ send, maxBatch: 10, maxWait: 30 })
  track('a'); track('b')
  await sleep(70)
  expect(batches, 'batches').toEqual([['a', 'b']])
})

test('later events do not extend the wait', async () => {
  const { batches, send } = recorder()
  const { track } = createTracker({ send, maxBatch: 10, maxWait: 80 })
  track('a')
  await sleep(50)
  track('b')
  await sleep(60)
  expect(batches, 'batches').toEqual([['a', 'b']])
})

test('nothing is sent twice or empty, and each batch gets a full wait', async () => {
  const { batches, send } = recorder()
  const { track } = createTracker({ send, maxBatch: 2, maxWait: 60 })
  track(1)
  await sleep(35)
  track(2)
  await sleep(5)
  track(3)
  await sleep(35)
  expect(batches).toEqual([[1, 2]])
  await sleep(60)
  expect(batches).toEqual([[1, 2], [3]])
}, { hidden: true })

test('runs one send at a time', async () => {
  const { batches, send } = recorder(() => sleep(30))
  const { track } = createTracker({ send, maxBatch: 2, maxWait: 200 })
  for (const e of [1, 2, 3, 4, 5]) track(e)
  expect(batches, 'while sending').toEqual([[1, 2]])
  await sleep(50)
  expect(batches, 'after the first finishes').toEqual([[1, 2], [3, 4]])
}, { stage: 2 })

test('failed events are tried again, in order', async () => {
  const { batches, send } = recorder(async (_e, n) => { if (n === 1) throw 'offline' })
  const { track } = createTracker({ send, maxBatch: 2, maxWait: 30 })
  track(1); track(2)
  await sleep(5)
  track(3)
  await sleep(100)
  expect(batches, 'batches').toEqual([[1, 2], [1, 2], [3]])
}, { stage: 2 })

test('flush sends everything now', async () => {
  const { batches, send } = recorder()
  const { track, flush } = createTracker({ send, maxBatch: 2, maxWait: 5000 })
  track(1); track(2); track(3)
  expect(await flush(), 'result').toBe(true)
  expect(batches, 'batches').toEqual([[1, 2], [3]])
  expect(await flush(), 'result when empty').toBe(true)
  expect(batches.length, 'send count').toBe(2)
}, { stage: 2 })

test('keeps only the newest events when the queue is full', async () => {
  const { batches, send } = recorder(() => sleep(20))
  const { track, flush } = createTracker({ send, maxBatch: 2, maxWait: 1000, maxQueue: 3 })
  for (const e of [1, 2, 3, 4, 5, 6]) track(e)
  await flush()
  expect(batches, 'batches').toEqual([[1, 2], [4, 5], [6]])
}, { stage: 2 })

test('waits before retrying, even when more events arrive', async () => {
  const { batches, send } = recorder((_e, n) => { if (n === 1) throw 'sync' })
  const { track } = createTracker({ send, maxBatch: 2, maxWait: 80 })
  track(1); track(2)
  await sleep(10)
  track(3); track(4)
  await sleep(20)
  expect(batches.length).toBe(1)
  await sleep(100)
  expect(batches).toEqual([[1, 2], [1, 2], [3, 4]])
}, { stage: 2, hidden: true })

test('flush reports failure, keeps events, and trims returned batches', async () => {
  let online = false
  const { batches, send } = recorder(async () => { await sleep(5); if (!online) throw 'offline' })
  const { track, flush } = createTracker({ send, maxBatch: 3, maxWait: 5000, maxQueue: 3 })
  track(1); track(2); track(3); track(4)
  expect(await flush()).toBe(false)
  expect(batches.length).toBe(1)
  online = true
  expect(await flush()).toBe(true)
  expect(batches).toEqual([[1, 2, 3], [2, 3, 4]])
}, { stage: 2, hidden: true })
