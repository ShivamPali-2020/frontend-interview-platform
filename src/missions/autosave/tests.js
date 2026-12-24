const server = (work = () => sleep(20)) => {
  const s = { saved: [], running: 0, peak: 0 }
  s.save = async (doc) => {
    s.saved.push(doc)
    s.peak = Math.max(s.peak, ++s.running)
    try { return await work(doc, s.saved.length) } finally { s.running-- }
  }
  return s
}

test('saves immediately when idle', () => {
  const s = server()
  createAutosaver(s.save).update('v1')
  expect(s.saved, 'saves').toEqual(['v1'])
})

test('saves only the latest waiting version', async () => {
  const s = server()
  const { update } = createAutosaver(s.save)
  update('v1'); update('v2'); update('v3')
  expect(s.saved, 'while saving').toEqual(['v1'])
  await sleep(70)
  expect(s.saved, 'saves').toEqual(['v1', 'v3'])
  expect(s.peak, 'saves at once').toBe(1)
})

test('empty documents, and a new save after a pause', async () => {
  const s = server(() => sleep(5))
  const { update } = createAutosaver(s.save)
  update(''); update('x'); update(null)
  await sleep(40)
  expect(s.saved).toEqual(['', null])
  update(undefined)
  await sleep(15)
  update('last')
  await sleep(15)
  expect(s.saved).toEqual(['', null, undefined, 'last'])
}, { hidden: true })

test('updates during the second save', async () => {
  const s = server(() => sleep(20))
  const { update } = createAutosaver(s.save)
  update(1); update(2)
  await sleep(30)
  update(3); update(4)
  await sleep(60)
  expect(s.saved).toEqual([1, 2, 4])
  expect(s.peak).toBe(1)
}, { hidden: true })

test('reports an honest status', async () => {
  const s = server()
  const seen = []
  const { update } = createAutosaver(s.save, { onStatus: (x) => seen.push(x) })
  update(1); update(2)
  await sleep(70)
  expect(seen, 'statuses').toEqual(['saving', 'saved'])
}, { stage: 2 })

test('retries after a failure', async () => {
  const s = server(async (_doc, n) => { if (n === 1) throw 'offline' })
  const seen = []
  const { update } = createAutosaver(s.save, { onStatus: (x) => seen.push(x), retryDelay: 30 })
  update('text')
  await sleep(10)
  expect(seen, 'statuses after failing').toEqual(['saving', 'error'])
  await sleep(60)
  expect(seen, 'statuses').toEqual(['saving', 'error', 'saving', 'saved'])
  expect(s.saved, 'saves').toEqual(['text', 'text'])
}, { stage: 2 })

test('whenSaved waits for the newest document', async () => {
  const s = server()
  const { update, whenSaved } = createAutosaver(s.save)
  await whenSaved()
  update(1); update(2)
  await whenSaved()
  expect([s.saved, s.running], 'saves and running count').toEqual([[1, 2], 0])
}, { stage: 2 })

test('an update replaces the scheduled retry', async () => {
  const s = server(async (_doc, n) => { if (n === 1) throw 'offline' })
  const { update } = createAutosaver(s.save, { retryDelay: 60 })
  update('old')
  await sleep(10)
  update('new')
  expect(s.saved).toEqual(['old', 'new'])
  await sleep(90)
  expect(s.saved).toEqual(['old', 'new'])
}, { stage: 2, hidden: true })

test('a failure keeps the newest text, and whenSaved survives failures', async () => {
  const s = server(async (_doc, n) => { await sleep(10); if (n < 3) throw 'offline' })
  const { update, whenSaved } = createAutosaver(s.save, { retryDelay: 15 })
  update('a'); update('b')
  await whenSaved()
  expect(s.saved).toEqual(['a', 'b', 'b'])
}, { stage: 2, hidden: true })

test('synchronous throws are failures', async () => {
  let calls = 0
  const seen = []
  const { update, whenSaved } = createAutosaver(() => { if (++calls === 1) throw 'sync' }, { retryDelay: 5, onStatus: (x) => seen.push(x) })
  update('a')
  await whenSaved()
  await sleep(5)
  expect(seen).toEqual(['saving', 'error', 'saving', 'saved'])
}, { stage: 2, hidden: true })
