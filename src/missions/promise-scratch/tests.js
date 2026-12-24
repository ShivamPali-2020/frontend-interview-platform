// Turns a MyPromise into a native one without trusting anything but then().
const settle = (promise) => new Promise((done) => {
  promise.then((value) => done(['fulfilled', value]), (reason) => done(['rejected', reason]))
})
const later = (ms, value) => new MyPromise((resolve) => setTimeout(() => resolve(value), ms))

test('passes values along a chain', async () => {
  expect(await settle(later(5, 20).then((n) => n + 1).then((n) => n * 2))).toEqual(['fulfilled', 42])
})

test('thrown errors reach the next onRejected, which can recover', async () => {
  const promise = new MyPromise((_, reject) => reject('offline'))
  expect(await settle(promise.then((v) => v)), 'without a handler').toEqual(['rejected', 'offline'])
  expect(await settle(promise.then(null, (e) => `${e}, recovered`)), 'with a handler').toEqual(['fulfilled', 'offline, recovered'])
  expect(await settle(later(1).then(() => { throw 'lost' })), 'after a throw').toEqual(['rejected', 'lost'])
})

test('callbacks never run synchronously', async () => {
  const log = []
  new MyPromise((resolve) => { log.push('executor'); resolve() }).then(() => log.push('callback'))
  log.push('after')
  await sleep(5)
  expect(log, 'order').toEqual(['executor', 'after', 'callback'])
})

test('settles once, including after a throw', async () => {
  expect(await settle(new MyPromise((resolve, reject) => { resolve(1); reject(2); resolve(3); throw 4 }))).toEqual(['fulfilled', 1])
  expect(await settle(new MyPromise(() => { throw 'early' }))).toEqual(['rejected', 'early'])
}, { hidden: true })

test('several callbacks run in order, before timers', async () => {
  const log = []
  setTimeout(() => log.push('timer'), 0)
  const promise = new MyPromise((resolve) => resolve('x'))
  promise.then(() => log.push(1))
  promise.then(() => log.push(2))
  await sleep(20)
  promise.then(() => log.push(3))
  expect(log).toEqual([1, 2, 'timer'])
  await sleep(5)
  expect(log).toEqual([1, 2, 'timer', 3])
  expect(await settle(promise.then(5).then(undefined, 6))).toEqual(['fulfilled', 'x'])
}, { hidden: true })

test('waits for returned promises', async () => {
  expect(await settle(later(1).then(() => later(10, 'profile')))).toEqual(['fulfilled', 'profile'])
  expect(await settle(new MyPromise((resolve) => resolve(later(5, 'inner'))))).toEqual(['fulfilled', 'inner'])
  expect(await settle(later(1).then(() => new MyPromise((_, reject) => reject('no'))))).toEqual(['rejected', 'no'])
}, { stage: 2 })

test('catch, resolve and reject', async () => {
  expect(await settle(MyPromise.reject('no').catch((e) => `${e} problem`))).toEqual(['fulfilled', 'no problem'])
  const promise = MyPromise.resolve(1)
  expect(MyPromise.resolve(promise) === promise, 'returns the same promise').toBe(true)
}, { stage: 2 })

test('finally passes the result through', async () => {
  let args
  expect(await settle(MyPromise.resolve('ok').finally((...a) => { args = a; return 'ignored' }))).toEqual(['fulfilled', 'ok'])
  expect(args, 'callback arguments').toEqual([])
  expect(await settle(MyPromise.reject('no').finally(() => {}))).toEqual(['rejected', 'no'])
  expect(await settle(MyPromise.resolve('ok').finally(() => { throw 'cleanup' }))).toEqual(['rejected', 'cleanup'])
}, { stage: 2 })

test('does not trust promise-like objects', async () => {
  const twice = { then(resolve, reject) { resolve('first'); resolve('second'); reject('third'); throw 'fourth' } }
  expect(await settle(MyPromise.resolve(twice))).toEqual(['fulfilled', 'first'])
  expect(await settle(MyPromise.resolve(1).then(() => ({ then() { throw 'broken' } })))).toEqual(['rejected', 'broken'])
  const fn = Object.assign(() => {}, { then: (resolve) => resolve('from function') })
  expect(await settle(MyPromise.resolve(fn))).toEqual(['fulfilled', 'from function'])
  expect(await settle(MyPromise.resolve({ then: 5 }))).toEqual(['fulfilled', { then: 5 }])
}, { stage: 2, hidden: true })

test('waiting for itself, and locked in promises', async () => {
  const self = later(1).then(() => self)
  const [state, reason] = await settle(self)
  expect([state, reason instanceof TypeError]).toEqual(['rejected', true])
  const locked = new MyPromise((resolve, reject) => { resolve(later(10, 'inner')); reject('late') })
  expect(await settle(locked)).toEqual(['fulfilled', 'inner'])
}, { stage: 2, hidden: true })

test('finally waits, and rejections inside it win', async () => {
  let cleaned = false
  const result = await settle(MyPromise.resolve('ok').finally(() => later(15).then(() => { cleaned = true })))
  expect([result, cleaned]).toEqual([['fulfilled', 'ok'], true])
  expect(await settle(MyPromise.reject('a').finally(() => MyPromise.reject('b')))).toEqual(['rejected', 'b'])
}, { stage: 2, hidden: true })
