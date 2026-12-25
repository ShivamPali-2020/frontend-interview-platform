const after = (ms, value) => sleep(ms).then(() => value)
const failAfter = (ms, reason) => sleep(ms).then(() => { throw reason })

test('all keeps input order', async () => {
  expect(await all([after(30, 'orders'), after(5, 'payouts')])).toEqual(['orders', 'payouts'])
})

test('all rejects with the first failure', async () => {
  const error = await rejection(all([after(20, 1), failAfter(5, 'payouts down')]))
  expect(error, 'reason').toBe('payouts down')
})

test('race settles with the first result', async () => {
  expect(await race([after(40, 'slow'), after(5, 'fast')])).toBe('fast')
  expect(await rejection(race([after(40, 'slow'), failAfter(5, 'timeout')])), 'reason').toBe('timeout')
})

test('empty input, undefined values and an untouched input', async () => {
  expect(await all([])).toEqual([])
  const input = [after(1), after(10, 2)]
  const copy = [...input]
  expect(await all(input)).toEqual([undefined, 2])
  expect(input.length === 2 && input.every((p, i) => p === copy[i])).toBe(true)
}, { hidden: true })

test('all does not wait after a failure', async () => {
  const first = await race([rejection(all([after(200), failAfter(5, 'x'), failAfter(10, 'y')])), after(100, 'too slow')])
  expect(first).toBe('x')
}, { hidden: true })

test('allSettled reports every outcome', async () => {
  expect(await allSettled([after(10, 'orders'), failAfter(5, 'down')])).toEqual([
    { status: 'fulfilled', value: 'orders' },
    { status: 'rejected', reason: 'down' },
  ])
}, { stage: 2 })

test('any returns the first success', async () => {
  expect(await any([failAfter(1, 'mirror 1'), after(20, 'mirror 2'), after(60, 'mirror 3')])).toBe('mirror 2')
}, { stage: 2 })

test('any collects the errors when everything fails', async () => {
  const error = await rejection(any([failAfter(15, 'a'), failAfter(5, 'b')]))
  expect(error instanceof AggregateError, 'is an AggregateError').toBe(true)
  expect(error.errors, 'errors').toEqual(['a', 'b'])
}, { stage: 2 })

test('plain values, thenables and other iterables', async () => {
  const thenable = { then: (resolve) => resolve('then') }
  const items = () => new Set([1, thenable, Promise.resolve(3)])
  expect(await all(items())).toEqual([1, 'then', 3])
  expect(await race(items())).toBe(1)
  expect(await any(items())).toBe(1)
  expect(await allSettled(items())).toEqual([1, 'then', 3].map((value) => ({ status: 'fulfilled', value })))
}, { stage: 2, hidden: true })

test('empty input for the new helpers', async () => {
  expect(await allSettled([])).toEqual([])
  const error = await rejection(any([]))
  expect(error instanceof AggregateError).toBe(true)
  expect(error.errors).toEqual([])
}, { stage: 2, hidden: true })
