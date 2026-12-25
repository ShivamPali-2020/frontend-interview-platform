const network = (work = () => sleep(5)) => {
  const n = { sent: [], running: 0, peak: 0, progress: [] }
  n.onProgress = (fraction) => n.progress.push(Math.round(fraction * 100))
  n.sendChunk = async (index, start, end, signal) => {
    n.sent.push(index)
    n.peak = Math.max(n.peak, ++n.running)
    try { return await work(index, n.sent.filter((i) => i === index).length, signal) } finally { n.running-- }
  }
  return n
}

test('sends every part of the file in order', async () => {
  const calls = []
  await createUpload({ size: 25, chunkSize: 10, sendChunk: async (i, a, b) => { calls.push([i, a, b]) } }).start()
  expect(calls, 'index, start, end').toEqual([[0, 0, 10], [1, 10, 20], [2, 20, 25]])
})

test('reports progress in bytes', async () => {
  const n = network()
  await createUpload({ size: 25, chunkSize: 10, ...n }).start()
  expect(n.progress, 'percentages').toEqual([40, 80, 100])
  expect(n.peak, 'chunks at once').toBe(1)
})

test('empty files, exact sizes and no progress callback', async () => {
  const n = network()
  await createUpload({ size: 0, chunkSize: 10, ...n }).start()
  expect(n.sent).toEqual([])
  await createUpload({ size: 20, chunkSize: 10, sendChunk: n.sendChunk }).start()
  expect(n.sent).toEqual([0, 1])
}, { hidden: true })

test('sends several chunks at once', async () => {
  const n = network(() => sleep(15))
  await createUpload({ size: 50, chunkSize: 10, parallel: 3, ...n }).start()
  expect(n.peak, 'most chunks at once').toBe(3)
  expect(n.sent, 'start order').toEqual([0, 1, 2, 3, 4])
}, { stage: 2 })

test('tries failed chunks again', async () => {
  const n = network(async (index, attempt) => { if (index === 1 && attempt < 3) throw 'dropped' })
  await createUpload({ size: 30, chunkSize: 10, retries: 2, ...n }).start()
  expect(n.sent, 'chunks sent').toEqual([0, 1, 1, 1, 2])
}, { stage: 2 })

test('start continues after a failure', async () => {
  let online = false
  const n = network(async (index) => { if (index === 1 && !online) throw 'offline' })
  const upload = createUpload({ size: 30, chunkSize: 10, ...n })
  expect(await rejection(upload.start()), 'reason').toBe('offline')
  online = true
  await upload.start()
  expect(n.sent, 'chunks sent').toEqual([0, 1, 1, 2])
}, { stage: 2 })

test('pause stops and resume continues', async () => {
  const n = network(() => sleep(25))
  const upload = createUpload({ size: 30, chunkSize: 10, ...n })
  let finished = false
  const all = upload.start().then(() => { finished = true })
  await sleep(35)
  upload.pause()
  await sleep(50)
  expect(n.sent, 'sent before resuming').toEqual([0, 1])
  expect(finished, 'finished while paused').toBe(false)
  upload.resume()
  await all
  expect(n.sent, 'chunks sent').toEqual([0, 1, 1, 2])
  expect(n.progress, 'percentages').toEqual([33, 67, 100])
}, { stage: 2 })

test('continues an earlier session', async () => {
  const n = network()
  await createUpload({ size: 25, chunkSize: 10, completed: [0, 2], ...n }).start()
  expect(n.sent, 'chunks sent').toEqual([1])
  expect(n.progress, 'percentages').toEqual([100])
}, { stage: 2 })

test('a pause aborts the signal and costs no retry', async () => {
  let aborted = 0
  const n = network((_i, _a, signal) => new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, 30)
    signal.addEventListener('abort', () => { aborted++; clearTimeout(timer); reject(signal.reason) })
  }))
  const upload = createUpload({ size: 20, chunkSize: 10, parallel: 2, ...n })
  const all = upload.start()
  await sleep(5)
  upload.pause(); upload.pause()
  await sleep(5)
  expect([aborted, n.running]).toEqual([2, 0])
  upload.resume(); upload.resume()
  await all
  expect(n.sent).toEqual([0, 1, 0, 1])
}, { stage: 2, hidden: true })

test('a final failure aborts the others and sends nothing more', async () => {
  const signals = []
  const n = network(async (index, _a, signal) => {
    signals[index] = signal
    await sleep(index === 1 ? 5 : 30)
    if (index === 1) throw 'dropped'
  })
  const upload = createUpload({ size: 60, chunkSize: 10, parallel: 2, ...n })
  expect(await rejection(upload.start())).toBe('dropped')
  expect(signals[0].aborted).toBe(true)
  await sleep(50)
  expect(n.sent).toEqual([0, 1])
}, { stage: 2, hidden: true })
