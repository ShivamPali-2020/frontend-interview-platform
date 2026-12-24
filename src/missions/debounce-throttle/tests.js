const recorder = () => {
  const calls = []
  return { calls, fn: (...args) => { calls.push(args.length > 1 ? args : args[0]) } }
}

test('debounce waits for quiet and uses the latest arguments', async () => {
  const { calls, fn } = recorder()
  const search = debounce(fn, 40)
  search('h'); search('he'); search('hea')
  expect(calls, 'calls before the wait').toEqual([])
  await sleep(80)
  expect(calls, 'calls').toEqual(['hea'])
})

test('throttle runs at once, then ignores calls during the window', async () => {
  const { calls, fn } = recorder()
  const track = throttle(fn, 40)
  track(0); track(5); track(9)
  expect(calls, 'calls').toEqual([0])
  await sleep(80)
  expect(calls, 'calls after the window').toEqual([0])
  track(20)
  expect(calls, 'calls').toEqual([0, 20])
})

test('each new call restarts the debounce wait', async () => {
  const { calls, fn } = recorder()
  const search = debounce(fn, 80)
  search(1)
  await sleep(50)
  search(2)
  await sleep(50)
  expect(calls).toEqual([])
  await sleep(70)
  expect(calls).toEqual([2])
  search(3)
  await sleep(120)
  expect(calls).toEqual([2, 3])
}, { hidden: true })

test('this, arguments and independent timing', async () => {
  const seen = []
  function fn(...args) { seen.push([this?.id, ...args]) }
  const a = { id: 'a', debounced: debounce(fn, 20), throttled: throttle(fn, 20) }
  const b = { id: 'b', debounced: debounce(fn, 20), throttled: throttle(fn, 20) }
  a.throttled(1, 2); b.throttled(3, 4)
  expect(seen).toEqual([['a', 1, 2], ['b', 3, 4]])
  a.debounced(5, 6); b.debounced(7, 8)
  await sleep(60)
  expect(seen.slice(2)).toEqual([['a', 5, 6], ['b', 7, 8]])
}, { hidden: true })

test('leading runs first, and trailing only if more calls came', async () => {
  const { calls, fn } = recorder()
  const save = debounce(fn, 40, { leading: true })
  save(1)
  expect(calls, 'calls').toEqual([1])
  await sleep(80)
  expect(calls, 'calls after a single click').toEqual([1])
  save(2); save(3); save(4)
  await sleep(80)
  expect(calls, 'calls after a burst').toEqual([1, 2, 4])
}, { stage: 2 })

test('cancel drops the pending run and flush performs it now', async () => {
  const { calls, fn } = recorder()
  const search = debounce(fn, 30)
  search('dropped'); search.cancel()
  search('now'); search.flush()
  expect(calls, 'calls').toEqual(['now'])
  await sleep(60)
  expect(calls, 'calls after the wait').toEqual(['now'])
}, { stage: 2 })

test('throttle with trailing delivers the final call', async () => {
  const { calls, fn } = recorder()
  const track = throttle(fn, 40, { trailing: true })
  track(0); track(50); track(100)
  await sleep(80)
  expect(calls, 'calls').toEqual([0, 100])
}, { stage: 2 })

test('leading without trailing', async () => {
  const { calls, fn } = recorder()
  const save = debounce(fn, 30, { leading: true, trailing: false })
  save(1); save(2)
  save.flush()
  await sleep(60)
  expect(calls).toEqual([1])
  save(3); save.cancel(); save(4)
  expect(calls).toEqual([1, 3, 4])
}, { stage: 2, hidden: true })

test('flush with nothing pending', async () => {
  const { calls, fn } = recorder()
  const search = debounce(fn, 20)
  search.flush()
  search(1)
  await sleep(50)
  search.flush()
  expect(calls).toEqual([1])
}, { stage: 2, hidden: true })

test('a trailing throttle run opens a new window, and cancel resets it', async () => {
  const { calls, fn } = recorder()
  const track = throttle(fn, 80, { trailing: true })
  track(1); track(2)
  await sleep(110)
  expect(calls).toEqual([1, 2])
  track(3)
  expect(calls).toEqual([1, 2])
  track.cancel()
  track(4)
  expect(calls).toEqual([1, 2, 4])
  await sleep(110)
  expect(calls).toEqual([1, 2, 4])
}, { stage: 2, hidden: true })
