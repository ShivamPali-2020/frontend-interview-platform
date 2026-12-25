const flaky = (failures, error = (n) => `error ${n}`) => {
  const attempts = []
  const times = []
  const operation = async (attempt) => {
    attempts.push(attempt)
    times.push(performance.now())
    if (attempts.length <= failures) throw error(attempts.length)
    return 'paid'
  }
  const gaps = () => times.slice(1).map((t, i) => t - times[i])
  return { attempts, gaps, operation }
}

test('keeps trying until an attempt succeeds', async () => {
  const { attempts, operation } = flaky(2)
  expect(await retry(operation, { retries: 3, baseDelay: 5 })).toBe('paid')
  expect(attempts, 'attempt numbers').toEqual([1, 2, 3])
})

test('rejects with the last error', async () => {
  const { attempts, operation } = flaky(9)
  expect(await rejection(retry(operation, { retries: 2, baseDelay: 5 })), 'reason').toBe('error 3')
  expect(attempts.length, 'attempts').toBe(3)
})

test('doubles the wait each time', async () => {
  const { gaps, operation } = flaky(3)
  await retry(operation, { retries: 3, baseDelay: 40 })
  const [first, second, third] = gaps()
  expect(first, 'first wait').toBeAtLeast(35)
  expect(first, 'first wait').toBeAtMost(75)
  expect(second, 'second wait').toBeAtLeast(75)
  expect(third, 'third wait').toBeAtLeast(155)
})

test('zero retries, no final wait and synchronous throws', async () => {
  const { attempts, operation } = flaky(9)
  const start = performance.now()
  expect(await rejection(retry(operation, { retries: 0, baseDelay: 400 }))).toBe('error 1')
  expect(attempts.length).toBe(1)
  expect(performance.now() - start).toBeAtMost(200)
  let calls = 0
  expect(await retry(() => { if (++calls === 1) throw 'sync'; return 'ok' }, { retries: 1, baseDelay: 1 })).toBe('ok')
}, { hidden: true })

test('maxDelay caps the wait', async () => {
  const { gaps, operation } = flaky(3)
  await retry(operation, { retries: 3, baseDelay: 20, maxDelay: 30 })
  expect(gaps()[2], 'third wait').toBeAtMost(65)
}, { stage: 2 })

test('does not retry an error that shouldRetry refuses', async () => {
  const { attempts, operation } = flaky(9, () => 'invalid card')
  const options = { retries: 3, baseDelay: 5, shouldRetry: (error) => error !== 'invalid card' }
  expect(await rejection(retry(operation, options)), 'reason').toBe('invalid card')
  expect(attempts.length, 'attempts').toBe(1)
}, { stage: 2 })

test('abort ends the wait immediately', async () => {
  const { attempts, operation } = flaky(9)
  const controller = new AbortController()
  const start = performance.now()
  const failed = rejection(retry(operation, { retries: 3, baseDelay: 400, signal: controller.signal }))
  await sleep(20)
  controller.abort('left the page')
  expect(await failed, 'reason').toBe('left the page')
  expect(performance.now() - start, 'time to stop').toBeAtMost(250)
  expect(attempts.length, 'attempts').toBe(1)
}, { stage: 2 })

test('jitter scales the capped delay', async () => {
  const original = Math.random
  try {
    Math.random = () => 0
    const none = flaky(1)
    await retry(none.operation, { retries: 1, baseDelay: 300, jitter: true })
    expect(none.gaps()[0]).toBeAtMost(150)
    Math.random = () => 0.5
    const half = flaky(1)
    await retry(half.operation, { retries: 1, baseDelay: 1000, maxDelay: 120, jitter: true })
    expect(half.gaps()[0]).toBeAtLeast(50)
    expect(half.gaps()[0]).toBeAtMost(110)
  } finally {
    Math.random = original
  }
}, { stage: 2, hidden: true })

test('aborted before the start or during an attempt', async () => {
  const early = flaky(9)
  const options = { retries: 3, baseDelay: 5 }
  expect(await rejection(retry(early.operation, { ...options, signal: AbortSignal.abort('early') }))).toBe('early')
  expect(early.attempts.length).toBe(0)
  const controller = new AbortController()
  let calls = 0
  const operation = async () => { calls++; controller.abort('during'); throw 'network' }
  expect(await rejection(retry(operation, { ...options, signal: controller.signal }))).toBe('during')
  expect(calls).toBe(1)
}, { stage: 2, hidden: true })
