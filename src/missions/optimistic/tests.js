const deferred = () => {
  let resolve, reject
  const promise = new Promise((a, b) => { resolve = a; reject = b })
  return { promise, resolve, reject, commit: () => promise }
}
const add = (item) => (list) => [...list, item]

test('shows the update immediately and keeps it', async () => {
  const likes = createOptimistic(10)
  const server = deferred()
  const saving = likes.run((n) => n + 1, server.commit)
  expect(likes.value, 'before the answer').toBe(11)
  server.resolve('saved')
  expect(await saving, 'result').toBe('saved')
  expect(likes.value, 'after the answer').toBe(11)
})

test('undoes the update when the server refuses', async () => {
  const likes = createOptimistic(10)
  const server = deferred()
  const failed = rejection(likes.run((n) => n + 1, server.commit))
  server.reject('offline')
  expect(await failed, 'reason').toBe('offline')
  expect(likes.value).toBe(10)
})

test('commit runs once, after the update, and may throw', async () => {
  const likes = createOptimistic(1)
  const seen = []
  await likes.run((n) => n + 1, async () => { seen.push(likes.value) })
  expect(seen).toEqual([2])
  expect(await rejection(likes.run((n) => n + 1, () => { throw 'sync' }))).toBe('sync')
  expect(likes.value).toBe(2)
  await likes.run((n) => n * 5, async () => {})
  expect(likes.value).toBe(10)
}, { hidden: true })

test('a failure removes only its own update', async () => {
  const list = createOptimistic([])
  const like = deferred()
  const comment = deferred()
  const failed = rejection(list.run(add('like'), like.commit))
  const saved = list.run(add('comment'), comment.commit)
  expect(list.value, 'both shown').toEqual(['like', 'comment'])
  comment.resolve()
  await saved
  like.reject('no')
  await failed
  expect(list.value, 'after the like failed').toEqual(['comment'])
}, { stage: 2 })

test('reset replaces the server value and keeps open updates', async () => {
  const list = createOptimistic(['old'])
  await list.run(add('done'), async () => {})
  const open = deferred()
  const saving = list.run(add('open'), open.commit)
  list.reset(['fresh', 'done'])
  expect(list.value, 'after reset').toEqual(['fresh', 'done', 'open'])
  open.resolve()
  await saving
  expect(list.value, 'after saving').toEqual(['fresh', 'done', 'open'])
}, { stage: 2 })

test('subscribers hear about changes only', async () => {
  const n = createOptimistic(1)
  const seen = []
  const stop = n.subscribe((value) => seen.push(value))
  await n.run((v) => v + 1, async () => {})
  await rejection(n.run((v) => v * 10, async () => { throw 'no' }))
  await n.run((v) => v, async () => {})
  stop()
  n.reset(50)
  expect(seen, 'values').toEqual([2, 20, 2])
}, { stage: 2 })

test('start order matters, not finish order', async () => {
  const n = createOptimistic(1)
  const [a, b, c] = [deferred(), deferred(), deferred()]
  const runs = [n.run((v) => v + 1, a.commit), n.run((v) => v * 10, b.commit), rejection(n.run((v) => v - 5, c.commit))]
  expect(n.value).toBe(15)
  b.resolve(); await runs[1]
  expect(n.value).toBe(15)
  c.reject('no'); await runs[2]
  expect(n.value).toBe(20)
  a.resolve(); await runs[0]
  expect(n.value).toBe(20)
}, { stage: 2, hidden: true })

test('reset drops finished updates that were waiting behind an open one', async () => {
  const list = createOptimistic([])
  const [a, b] = [deferred(), deferred()]
  const first = rejection(list.run(add('a'), a.commit))
  const second = list.run(add('b'), b.commit)
  b.resolve(); await second
  list.reset(['b'])
  expect(list.value).toEqual(['b', 'a'])
  a.reject('no'); await first
  expect(list.value).toEqual(['b'])
}, { stage: 2, hidden: true })
