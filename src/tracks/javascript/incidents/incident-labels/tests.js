/** A desk with six orders, and a printer that refuses some of them, or does not answer. */
function start({ refuses = [], silent = [], PATIENCE = 60_000 } = {}) {
  const seen = { printed: [], running: 0, most: 0 }
  mount({
    'orders.js': { orders: [1, 2, 3, 4, 5, 6].map((id) => ({ id, name: `Customer ${id}`, address: '1 Main Road' })) },
    'printer.js': {
      PATIENCE,
      printer: { open: false },
      print: ({ id }, { signal } = {}) =>
        new Promise((resolve, reject) => {
          seen.most = Math.max(seen.most, ++seen.running)
          const timer = setTimeout(() => {
            if (silent.includes(id)) return
            seen.running--
            if (refuses.includes(id)) return reject(new Error('Out of ink'))
            seen.printed.push(id)
            resolve()
          }, 25)
          signal?.addEventListener('abort', () => {
            clearTimeout(timer)
            seen.running--
            reject(signal.reason)
          })
        }),
    },
  })
  return seen
}
const pack = async (times) => {
  for (let i = 0; i < times; i++) await user.click(screen.getByRole('button', { name: 'Pack next order' }))
}
const states = () => screen.getAllByRole('listitem').map((item) => /waits|prints|printed|failed/.exec(item.textContent)?.[0])

test('prints every label, in order', async () => {
  const seen = start()
  await pack(3)
  await waitFor(() => expect(states(), 'states').toEqual(['printed', 'printed', 'printed']))
  expect(seen.printed, 'labels').toEqual([1, 2, 3])
})

test('a label that cannot be printed does not stop the others', async () => {
  const seen = start({ refuses: [2] })
  await pack(4)
  await waitFor(() => expect(states(), 'states').toEqual(['printed', 'failed', 'printed', 'printed']))
  expect(seen.printed, 'labels').toEqual([1, 3, 4])
})

test('says why a label has failed', async () => {
  start({ refuses: [1] })
  await pack(1)
  await waitFor(() => screen.getByText(/failed.*Out of ink/))
})

test('several bad labels, and orders that come later', async () => {
  const seen = start({ refuses: [1, 2, 4] })
  await pack(3)
  await waitFor(() => expect(states()).toEqual(['failed', 'failed', 'printed']))
  await sleep(80)
  await pack(3)
  await waitFor(() => expect(states()).toEqual(['failed', 'failed', 'printed', 'failed', 'printed', 'printed']))
  expect(seen.most).toBe(1)
}, { hidden: true })

test('goes on when the printer does not answer', async () => {
  const seen = start({ silent: [2], PATIENCE: 300 })
  await pack(3)
  await waitFor(() => expect(states()[1], 'the second label').toBe('failed'), { timeout: 2000 })
  await waitFor(() => expect(states(), 'states').toEqual(['printed', 'failed', 'printed']))
  expect(seen.printed, 'labels').toEqual([1, 3])
}, { stage: 2 })

test('takes back the job that hangs', async () => {
  const seen = start({ silent: [1, 2], refuses: [4], PATIENCE: 200 })
  await pack(5)
  await waitFor(() => expect(states()).toEqual(['failed', 'failed', 'printed', 'failed', 'printed']), { timeout: 3000 })
  expect(seen.most).toBe(1)
  expect(seen.running).toBe(0)
}, { stage: 2, hidden: true })
