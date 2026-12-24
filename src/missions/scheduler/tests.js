const busy = (ms) => { const end = performance.now() + ms; while (performance.now() < end); }

test('runs tasks later, in order, and returns their results', async () => {
  const { add } = createScheduler({ budget: 10 })
  const log = []
  const first = add(() => { log.push(1); return 'one' })
  const second = add(() => { log.push(2); return 'two' })
  expect(log, 'during add').toEqual([])
  expect(await Promise.all([first, second]), 'results').toEqual(['one', 'two'])
  expect(log, 'order').toEqual([1, 2])
})

test('lets other events in between long work', async () => {
  const { add } = createScheduler({ budget: 10 })
  let done = 0
  const all = Array.from({ length: 12 }, () => add(() => { busy(8); done++ }))
  let doneAtClick
  setTimeout(() => { doneAtClick = done }, 5)
  await Promise.all(all)
  expect(doneAtClick, 'tasks finished before the click was handled').toBeAtMost(8)
})

test('a failing task affects only itself', async () => {
  const { add } = createScheduler({ budget: 10 })
  const failed = rejection(add(() => { throw 'bad contact' }))
  const fine = add(() => 'ok')
  expect(await failed, 'reason').toBe('bad contact')
  expect(await fine).toBe('ok')
})

test('small tasks share a turn', async () => {
  const { add } = createScheduler({ budget: 20 })
  const begin = performance.now()
  await Promise.all(Array.from({ length: 300 }, () => add(() => {})))
  expect(performance.now() - begin).toBeAtMost(400)
}, { hidden: true })

test('works again after being idle, and tasks can add tasks', async () => {
  const { add } = createScheduler({ budget: 5 })
  await add(() => 1)
  await sleep(10)
  let inner
  await add(() => { inner = add(() => 'inner') })
  expect(await inner).toBe('inner')
}, { hidden: true })

test('important tasks go first', async () => {
  const { add } = createScheduler({ budget: 50 })
  const log = []
  await Promise.all([
    add(() => log.push('idle'), { priority: 'idle' }),
    add(() => log.push('normal')),
    add(() => log.push('user'), { priority: 'user' }),
    add(() => log.push('normal 2')),
  ])
  expect(log, 'order').toEqual(['user', 'normal', 'normal 2', 'idle'])
}, { stage: 2 })

test('generators pause for more important work', async () => {
  const { add } = createScheduler({ budget: 5 })
  const log = []
  const index = add(function* () {
    for (let i = 0; i < 6; i++) { busy(6); log.push(i); yield }
    return 'index'
  })
  await sleep(1)
  await add(() => log.push('click'), { priority: 'user' })
  expect(log.indexOf('click'), 'steps before the click').toBeAtMost(4)
  expect(await index, 'generator result').toBe('index')
  expect(log.length, 'log length').toBe(7)
}, { stage: 2 })

test('cancelled tasks never run', async () => {
  const { add } = createScheduler({ budget: 10 })
  const controller = new AbortController()
  let ran = false
  const failed = rejection(add(() => { ran = true }, { signal: controller.signal }))
  controller.abort('cancelled')
  expect(await failed, 'reason').toBe('cancelled')
  expect(await rejection(add(() => { ran = true }, { signal: controller.signal })), 'reason when already aborted').toBe('cancelled')
  await add(() => {})
  expect(ran, 'task ran').toBe(false)
}, { stage: 2 })

test('a paused generator is stopped and cleaned up', async () => {
  const { add } = createScheduler({ budget: 1 })
  const controller = new AbortController()
  let steps = 0
  let cleaned = false
  const failed = rejection(add(function* () {
    try { while (steps < 200) { steps++; busy(2); yield } } finally { cleaned = true }
  }, { signal: controller.signal }))
  await sleep(20)
  controller.abort('stop')
  expect(await failed).toBe('stop')
  const seen = steps
  await sleep(20)
  expect(cleaned && steps === seen && steps < 200).toBe(true)
  expect(await add(() => 'next')).toBe('next')
}, { stage: 2, hidden: true })

test('same level never mixes, and generator errors reject', async () => {
  const { add } = createScheduler({ budget: 1 })
  const log = []
  const steps = (name) => function* () { for (let i = 0; i < 3; i++) { busy(1); log.push(name); yield } }
  const failed = rejection(add(function* () { yield; throw 'broken' }))
  await Promise.all([add(steps('a')), add(steps('b'))])
  expect(log.join('')).toBe('aaabbb')
  expect(await failed).toBe('broken')
}, { stage: 2, hidden: true })
