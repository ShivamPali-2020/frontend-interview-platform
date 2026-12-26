/** A file with some rows, each of which takes `work` milliseconds of computing. A test can change that later. */
function start(file) {
  mount({
    'school.js': {
      files: { 'test.csv': {} },
      rowsOf: () => Array.from({ length: file.rows }, (_, i) => ({ name: `Pupil ${i + 1}` })),
      check: async (row) => {
        const end = performance.now() + file.work
        while (performance.now() < end);
        return row
      },
    },
  })
}
const press = (name) => user.click(screen.getByRole('button', { name }))
const status = () => screen.getByRole('status').textContent
const CANCELLED = 'Cancelled. Nothing was imported'

test('imports every row', async () => {
  start({ rows: 300, work: 1 })
  await press('Import')
  await waitFor(() => expect(status(), 'the status').toBe('300 pupils imported'), { timeout: 3000 })
})

test('Cancel ends it at once', async () => {
  start({ rows: 1500, work: 1 })
  await press('Import')
  await sleep(100)
  const clicked = performance.now()
  await press('Cancel')
  await waitFor(() => expect(status(), 'the status').toBe(CANCELLED), { interval: 10 })
  expect(performance.now() - clicked, 'milliseconds until it ended').toBeAtMost(600)
})

test('one sees how far it is, and can begin again after Cancel', async () => {
  const file = { rows: 1500, work: 1 }
  start(file)
  await press('Import')
  const seen = new Set()
  await waitFor(() => { seen.add(status()); expect(seen.size).toBeAtLeast(3) }, { interval: 25 })
  await press('Cancel')
  await waitFor(() => expect(status()).toBe(CANCELLED))
  file.work = 0
  await press('Import')
  await waitFor(() => expect(status()).toBe('1,500 pupils imported'), { timeout: 3000 })
}, { hidden: true })

test('twenty thousand quick rows are still quick', async () => {
  start({ rows: 20_000, work: 0 })
  const began = performance.now()
  await press('Import')
  await waitFor(() => expect(status(), 'the status').toBe('20,000 pupils imported'), { timeout: 2000 })
  expect(performance.now() - began, 'milliseconds').toBeAtMost(2000)
}, { stage: 2 })

test('Cancel is also quick when every row takes long', async () => {
  start({ rows: 150, work: 20 })
  await press('Import')
  await sleep(100)
  const clicked = performance.now()
  await press('Cancel')
  await waitFor(() => expect(status()).toBe(CANCELLED), { interval: 10 })
  expect(performance.now() - clicked).toBeAtMost(600)
}, { stage: 2, hidden: true })
