// A server that counts requests and answers after a moment.
function server(answer = (n) => ({ n }), ms = 10) {
  const s = { calls: 0, signals: [] }
  s.load = async ({ signal } = {}) => { const n = ++s.calls; s.signals.push(signal); await sleep(ms); return answer(n) }
  return s
}

test('loads, then reports the data', async () => {
  const s = server(), seen = []
  const w = createQueryClient().watch({ key: ['user', 1], load: s.load }, (r) => seen.push(r))
  expect(w.result, 'first result').toEqual({ status: 'pending', data: undefined, error: undefined, isFetching: true })
  await sleep(30)
  expect(seen, 'changes').toEqual([{ status: 'success', data: { n: 1 }, error: undefined, isFetching: false }])
  expect(w.result === seen[0] && w.result === w.result, 'result stays the same object').toBe(true)
})

test('watchers share one load', async () => {
  const s = server(), client = createQueryClient()
  const watch = (key) => client.watch({ key, load: s.load }, () => {})
  const [a, b] = [watch(['todos', { page: 1, done: true }]), watch(['todos', { done: true, page: 1 }])]
  watch(['todos', { page: 2, done: true }])
  await sleep(30)
  expect(s.calls, 'loads for two different keys').toBe(2)
  expect(a.result === b.result, 'same result').toBe(true)
})

test('shows old data while loading new data', async () => {
  const s = server(), client = createQueryClient()
  const first = client.watch({ key: ['a'], load: s.load }, () => {})
  await sleep(30)
  const second = client.watch({ key: ['a'], load: s.load }, () => {})
  expect(second.result, 'result of the second watcher').toEqual({ status: 'success', data: { n: 1 }, error: undefined, isFetching: true })
  await sleep(30)
  expect(first.result.data, 'data of the first watcher').toEqual({ n: 2 })
})

test('fresh data is not loaded again', async () => {
  const s = server(), client = createQueryClient()
  const watch = (staleTime) => client.watch({ key: ['a'], load: s.load, staleTime }, () => {})
  watch(0)
  await sleep(30)
  expect(watch(5000).result.isFetching, 'isFetching').toBe(false)
  expect(s.calls, 'loads').toBe(1)
  watch(5)
  expect(s.calls, 'loads after a watcher with a short staleTime').toBe(2)
})

test('failures keep the old data', async () => {
  const s = server((n) => { if (n === 2) throw 'offline'; return n }), client = createQueryClient()
  const watch = () => client.watch({ key: ['a'], load: s.load, staleTime: 5000 }, () => {})
  const short = () => client.watch({ key: ['a'], load: s.load }, () => {})
  const w = watch()
  await sleep(30)
  short()
  await sleep(30)
  expect(w.result, 'after a failure').toEqual({ status: 'error', data: 1, error: 'offline', isFetching: false })
  watch()
  await sleep(30)
  expect(w.result, 'after trying again').toEqual({ status: 'success', data: 3, error: undefined, isFetching: false })
})

test('stopped watchers hear nothing, the others do', async () => {
  const s = server(), client = createQueryClient(), seen = []
  const a = client.watch({ key: ['a'], load: s.load }, () => seen.push('a'))
  client.watch({ key: ['a'], load: s.load }, () => seen.push('b'))
  a.stop(); a.stop()
  await sleep(30)
  expect(seen).toEqual(['b'])
}, { hidden: true })

test('data outlives its watchers, and a first failure has no data', async () => {
  const s = server((n) => { if (n === 1) throw 'offline'; return n }), client = createQueryClient()
  const watch = () => client.watch({ key: ['a'], load: s.load, staleTime: 5000 }, () => {})
  const a = watch()
  await sleep(30)
  expect(a.result).toEqual({ status: 'error', data: undefined, error: 'offline', isFetching: false })
  watch()
  await sleep(30)
  a.stop()
  expect([watch().result.data, s.calls]).toEqual([2, 2])
}, { hidden: true })

test('invalidate reloads what is watched', async () => {
  const client = createQueryClient()
  const todos = server(), one = server(), users = server()
  const w = client.watch({ key: ['todos'], load: todos.load, staleTime: 5000 }, () => {})
  const unwatched = () => client.watch({ key: ['todos', 1], load: one.load, staleTime: 5000 }, () => {})
  const temporary = unwatched()
  client.watch({ key: ['users'], load: users.load, staleTime: 5000 }, () => {})
  await sleep(30)
  temporary.stop()
  client.invalidate(['todos'])
  expect([w.result.data, w.result.isFetching], 'data and isFetching').toEqual([{ n: 1 }, true])
  expect([todos.calls, one.calls, users.calls], 'loads of todos, todos/1, users').toEqual([2, 1, 1])
  unwatched()
  expect(one.calls, 'loads of todos/1 when watched again').toBe(2)
}, { stage: 2 })

test('setData wins over a running load', async () => {
  const s = server(), client = createQueryClient(), seen = []
  client.watch({ key: ['a'], load: s.load }, (r) => seen.push(r.data))
  await sleep(30)
  client.watch({ key: ['a'], load: s.load }, () => {})
  client.setData(['a'], (old) => ({ n: old.n + 100 }))
  expect(client.getData(['a']), 'getData').toEqual({ n: 101 })
  await sleep(30)
  expect(seen.at(-1), 'last change').toEqual({ n: 101 })
  expect(s.signals[1].aborted, 'running load aborted').toBe(true)
  expect(client.watch({ key: ['a'], load: s.load, staleTime: 5000 }, () => {}).result.isFetching, 'loads again').toBe(false)
}, { stage: 2 })

test('stops loading when nobody is watching', async () => {
  const s = server(), client = createQueryClient()
  const [a, b] = [1, 2].map(() => client.watch({ key: ['a'], load: s.load }, () => {}))
  a.stop()
  expect(s.signals[0].aborted, 'aborted with one watcher left').toBe(false)
  b.stop()
  expect(s.signals[0].aborted, 'aborted without watchers').toBe(true)
  await sleep(30)
  expect(client.getData(['a']), 'data').toBe(undefined)
  const again = client.watch({ key: ['a'], load: s.load }, () => {})
  await sleep(30)
  expect(again.result.data, 'data when watched again').toEqual({ n: 2 })
}, { stage: 2 })

test('forgets data after keepTime', async () => {
  const s = server(), client = createQueryClient({ keepTime: 40 })
  const watch = () => client.watch({ key: ['a'], load: s.load, staleTime: 5000 }, () => {})
  const first = watch()
  await sleep(25)
  first.stop()
  await sleep(10)
  const second = watch()
  await sleep(60)
  expect(second.result.data, 'data kept for a new watcher').toEqual({ n: 1 })
  second.stop()
  await sleep(70)
  expect(client.getData(['a']), 'data after keepTime').toBe(undefined)
  expect(watch().result.status, 'status when watched again').toBe('pending')
}, { stage: 2 })

test('the same content is the same object', async () => {
  const s = server((n) => (n < 3 ? { list: [1, { a: 1, b: 2 }] } : { list: [] })), client = createQueryClient()
  const w = client.watch({ key: ['a'], load: s.load }, () => {})
  await sleep(30)
  const { data } = w.result
  client.invalidate(['a'])
  await sleep(30)
  expect([w.result.data === data, w.result.isFetching], 'same object, isFetching').toEqual([true, false])
  client.invalidate([])
  await sleep(30)
  expect(w.result.data, 'different content').toEqual({ list: [] })
}, { stage: 2 })

test('invalidating during a load starts over', async () => {
  const s = { calls: 0, signals: [] }, client = createQueryClient(), seen = []
  const load = async ({ signal }) => { const n = ++s.calls; s.signals.push(signal); await sleep(n === 1 ? 50 : 10); return n }
  client.watch({ key: ['todos', { page: 1 }], load }, (r) => seen.push(r.data))
  client.invalidate(['todos', { page: 1 }])
  client.invalidate(['todos', { page: 2 }])
  client.invalidate(['todos', { page: 1 }, 'more'])
  await sleep(80)
  expect([s.calls, s.signals[0].aborted, seen]).toEqual([2, true, [2]])
}, { stage: 2, hidden: true })

test('setData without watchers, and after an error', async () => {
  const client = createQueryClient({ keepTime: 30 })
  client.setData(['new'], 1)
  expect(client.getData(['new'])).toBe(1)
  const s = server(() => { throw 'offline' })
  const w = client.watch({ key: ['a'], load: s.load }, () => {})
  await sleep(20)
  client.setData(['a'], 5)
  expect(w.result).toEqual({ status: 'success', data: 5, error: undefined, isFetching: false })
  await sleep(50)
  expect([client.getData(['new']), client.getData(['a'])]).toEqual([undefined, 5])
}, { stage: 2, hidden: true })
