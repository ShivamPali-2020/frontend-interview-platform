const photo = (name, size = 1000, type = 'image/jpeg', lastModified = 1) => {
  const file = new File(['x'], name, { type, lastModified })
  Object.defineProperty(file, 'size', { value: size })
  return file
}
/** Counts the addresses of the previews, and puts the real functions back at the end. */
const check = (name, run, options) => test(name, async () => {
  const { createObjectURL, revokeObjectURL } = URL
  const open = new Map()
  let made = 0
  URL.createObjectURL = (file) => { const url = `data:,${++made}`; open.set(url, file.name); return url }
  URL.revokeObjectURL = (url) => void open.delete(url)
  try { await run({ open: () => [...open.values()], made: () => made }) } finally { Object.assign(URL, { createObjectURL, revokeObjectURL }) }
}, options)
/** React has drawn everything. Safari needs the longest. */
const settled = () => sleep(50)
/** Uploads that end when the check says so. */
function start() {
  const calls = []
  const reports = []
  mount({ 'api.ts': {
    MOST_BYTES: 5000,
    upload: (file, onProgress, signal) => new Promise((resolve, reject) => {
      calls.push({ name: file.name, onProgress, signal, done: async () => { resolve({ id: `id-${file.name}` }); await settled() }, fail: async () => { reject(new Error('no')); await settled() } })
      signal.addEventListener('abort', () => reject(signal.reason))
    }),
    sendReport: async (ids) => void reports.push(ids),
  } })
  return { calls, reports }
}
const add = async (...files) => { fireEvent.change(screen.getByLabelText('Add photos'), { target: { files } }); await settled() }
const press = async (name) => { await user.click(screen.getByRole('button', { name })); await settled() }
const list = () => screen.queryAllByRole('listitem').map((item) => `${item.textContent.match(/[a-z]+\.(jpg|png)/)[0]} ${item.textContent.match(/Waiting|Uploading|Done|Failed/)?.[0]}`)
const alerts = () => screen.queryAllByRole('alert').map((alert) => alert.textContent)

check('two at the same time, and the others wait', async () => {
  const { calls } = start()
  await add(photo('a.jpg'), photo('b.jpg'), photo('c.jpg'), photo('d.jpg'))
  expect(list(), 'list').toEqual(['a.jpg Uploading', 'b.jpg Uploading', 'c.jpg Waiting', 'd.jpg Waiting'])
  await calls[1].done()
  expect(list(), 'after b is done').toEqual(['a.jpg Uploading', 'b.jpg Done', 'c.jpg Uploading', 'd.jpg Waiting'])
  await calls[0].done()
  expect(calls.map((call) => call.name), 'uploads in this order').toEqual(['a.jpg', 'b.jpg', 'c.jpg', 'd.jpg'])
})

check('shows how far a photo is', async () => {
  const { calls } = start()
  await add(photo('a.jpg'))
  calls[0].onProgress(0.42)
  await waitFor(() => expect(screen.getByRole('progressbar', { name: 'a.jpg' }).getAttribute('aria-valuenow'), 'aria-valuenow').toBe('42'))
  await calls[0].done()
  expect(screen.queryByRole('progressbar'), 'progress bar at the end').toBe(null)
})

check('takes only photos, and not too large ones', async () => {
  const { calls } = start()
  await add(photo('a.jpg'), photo('plan.pdf', 10, 'application/pdf'), photo('big.png', 5001, 'image/png'), photo('exact.png', 5000, 'image/png'))
  expect(alerts(), 'alerts').toEqual(['plan.pdf is not a photo', 'big.png is too large'])
  expect(list(), 'list').toEqual(['a.jpg Uploading', 'exact.png Uploading'])
  await add(photo('a.jpg'), photo('c.jpg'))
  expect([alerts(), list().length, calls.length], 'after choosing a.jpg again and c.jpg').toEqual([[], 3, 2])
})

check('a failure does not stop the others', async () => {
  const { calls } = start()
  await add(photo('a.jpg'), photo('b.jpg'), photo('c.jpg'))
  await calls[0].fail()
  expect(list(), 'after a has failed').toEqual(['a.jpg Failed', 'b.jpg Uploading', 'c.jpg Uploading'])
  await press('Try a.jpg again')
  expect(list()[0], 'a waits again').toBe('a.jpg Waiting')
  await calls[1].done()
  expect([list()[0], calls.length], 'a begins again').toEqual(['a.jpg Uploading', 4])
})

check('removing stops an upload', async () => {
  const { calls } = start()
  await add(photo('a.jpg'), photo('b.jpg'), photo('c.jpg'))
  await press('Remove a.jpg')
  expect(calls[0].signal.aborted, 'signal of a aborted').toBe(true)
  expect(list(), 'list').toEqual(['b.jpg Uploading', 'c.jpg Uploading'])
  expect(calls[1].signal.aborted, 'signal of b aborted').toBe(false)
})

check('the same photo again, after it was removed', async () => {
  const { calls } = start()
  await add(photo('a.jpg'))
  await user.click(screen.getByRole('button', { name: 'Remove a.jpg' }))
  fireEvent.change(screen.getByLabelText('Add photos'), { target: { files: [photo('a.jpg'), photo('a.jpg', 1000, 'image/jpeg', 2)] } })
  await settled()
  expect([list(), calls.length]).toEqual([['a.jpg Uploading', 'a.jpg Uploading'], 3])
  await calls[1].done()
  expect(list()).toEqual(['a.jpg Done', 'a.jpg Uploading'])
}, { hidden: true })

check('previews are made once, and given back', async ({ open, made }) => {
  const { calls } = start()
  await add(photo('a.jpg'), photo('b.jpg'))
  expect(screen.getByRole('img', { name: 'b.jpg' }).getAttribute('src'), 'address of b').toBe('data:,2')
  calls[0].onProgress(0.5)
  await calls[0].done()
  expect(made(), 'addresses that were made').toBe(2)
  await press('Remove a.jpg')
  expect(open(), 'open addresses').toEqual(['b.jpg'])
  start()
  await settled()
  expect([open(), calls[1].signal.aborted], 'after leaving the page: open addresses, and b aborted').toEqual([[], true])
}, { stage: 2 })

check('photos can be dropped', async () => {
  start()
  const files = [photo('a.jpg'), photo('plan.pdf', 10, 'application/pdf')]
  fireEvent(screen.getByLabelText('Drop photos here'), Object.defineProperty(new Event('drop', { bubbles: true, cancelable: true }), 'dataTransfer', { value: { files } }))
  await settled()
  expect([list(), alerts()], 'list and alerts').toEqual([['a.jpg Uploading'], ['plan.pdf is not a photo']])
}, { stage: 2 })

check('sends the report in the order of the list', async () => {
  const { calls, reports } = start()
  const send = () => screen.getByRole('button', { name: 'Send report' })
  expect(send().disabled, 'disabled without photos').toBe(true)
  await add(photo('a.jpg'), photo('b.jpg'))
  expect(screen.queryByRole('button', { name: 'Move a.jpg up' }), '"Move up" of the first photo').toBe(null)
  await press('Move b.jpg up')
  await calls[0].done()
  expect(send().disabled, 'disabled while b is uploading').toBe(true)
  await calls[1].done()
  await press('Send report')
  expect(reports, 'reports').toEqual([['id-b.jpg', 'id-a.jpg']])
}, { stage: 2 })

check('a failed photo stops the report, and order decides who is next', async () => {
  const { calls } = start()
  await add(photo('a.jpg'), photo('b.jpg'), photo('c.jpg'), photo('d.jpg'))
  await press('Move d.jpg up')
  await calls[0].fail()
  expect(calls[2].name).toBe('d.jpg')
  await calls[1].done()
  for (const call of calls.slice(2)) await call.done()
  expect([list(), screen.getByRole('button', { name: 'Send report' }).disabled]).toEqual([['a.jpg Failed', 'b.jpg Done', 'd.jpg Done', 'c.jpg Done'], true])
  await press('Remove a.jpg')
  expect(screen.getByRole('button', { name: 'Send report' }).disabled).toBe(false)
}, { stage: 2, hidden: true })
