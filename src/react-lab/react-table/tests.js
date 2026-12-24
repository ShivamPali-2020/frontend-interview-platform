const make = (n, extra = () => ({})) => Array.from({ length: n }, (_, i) => ({ id: `T-${i + 1}`, customer: `Customer ${i + 1}`, amount: i + 1, status: 'Open', ...extra(i) }))
const start = (invoices) => { mount({ 'data.ts': { invoices } }); return invoices }
const ids = () => screen.queryAllByRole('rowheader').map((cell) => cell.textContent)
const press = (name) => user.click(screen.getByRole('button', { name }))
const header = (name) => screen.getAllByRole('columnheader').find((h) => h.textContent.startsWith(name))

test('shows ten rows per page', async () => {
  start(make(23))
  expect(ids(), 'first page').toEqual(make(10).map((r) => r.id))
  screen.getByText('Page 1 of 3')
  expect(screen.getByRole('button', { name: 'Previous' }).disabled, 'Previous disabled').toBe(true)
  await press('Next')
  await press('Next')
  expect(ids(), 'last page').toEqual(['T-21', 'T-22', 'T-23'])
  expect(screen.getByRole('button', { name: 'Next' }).disabled, 'Next disabled').toBe(true)
})

test('sorts numbers in both directions', async () => {
  start(make(4, (i) => ({ amount: [9, 100, 25, 3][i] })))
  await press('Amount')
  expect(ids(), 'ascending').toEqual(['T-4', 'T-1', 'T-3', 'T-2'])
  expect(header('Amount').getAttribute('aria-sort'), 'aria-sort').toBe('ascending')
  await press(/^Amount/)
  expect(ids(), 'descending').toEqual(['T-2', 'T-3', 'T-1', 'T-4'])
  expect(header('Amount').getAttribute('aria-sort'), 'aria-sort').toBe('descending')
})

test('sorts text without caring about case', async () => {
  start(make(3, (i) => ({ customer: ['beta', 'Zed', 'Alpha'][i] })))
  await press('Customer')
  expect(ids(), 'rows').toEqual(['T-3', 'T-1', 'T-2'])
})

test('sorts all pages and returns to the first', async () => {
  start(make(23, (i) => ({ amount: 100 - i })))
  await press('Next')
  await press('Amount')
  screen.getByText('Page 1 of 3')
  expect(ids()[0], 'first row').toBe('T-23')
})

test('equal rows keep their order both ways, and the data is untouched', async () => {
  const data = start(make(5, (i) => ({ amount: [2, 1, 2, 1, 2][i] })))
  await press('Amount')
  expect(ids()).toEqual(['T-2', 'T-4', 'T-1', 'T-3', 'T-5'])
  await press(/^Amount/)
  expect(ids()).toEqual(['T-1', 'T-3', 'T-5', 'T-2', 'T-4'])
  expect(data.map((r) => r.id)).toEqual(['T-1', 'T-2', 'T-3', 'T-4', 'T-5'])
}, { hidden: true })

test('another column starts ascending and takes over aria-sort', async () => {
  start(make(3))
  await press('Amount')
  await press(/^Amount/)
  await press('Customer')
  expect(header('Customer').getAttribute('aria-sort')).toBe('ascending')
  expect([null, 'none'].includes(header('Amount').getAttribute('aria-sort'))).toBe(true)
}, { hidden: true })

const box = (name) => screen.getByRole('checkbox', { name })

test('selects rows and whole pages', async () => {
  start(make(12))
  await user.click(box('Select T-2'))
  screen.getByText('1 selected')
  expect(box('Select page').indeterminate, 'indeterminate').toBe(true)
  await user.click(box('Select page'))
  screen.getByText('10 selected')
  expect([box('Select page').checked, box('Select page').indeterminate], 'checked and indeterminate').toEqual([true, false])
  await press('Next')
  expect(box('Select page').checked, 'checked on page 2').toBe(false)
  await user.click(box('Select T-12'))
  screen.getByText('11 selected')
}, { stage: 2 })

test('marks selected invoices as paid', async () => {
  start(make(12))
  expect(screen.getByRole('button', { name: 'Mark as paid' }).disabled, 'disabled').toBe(true)
  await user.click(box('Select T-1'))
  await press('Next')
  await user.click(box('Select T-11'))
  await press('Mark as paid')
  screen.getByText('0 selected')
  await user.selectOptions(screen.getByLabelText('Status'), 'Paid')
  expect(ids(), 'paid invoices').toEqual(['T-1', 'T-11'])
}, { stage: 2 })

test('filtering returns to page 1 and clears the selection', async () => {
  start(make(25, (i) => ({ status: i % 2 ? 'Paid' : 'Open' })))
  await press('Next')
  await user.click(box('Select T-11'))
  await user.selectOptions(screen.getByLabelText('Status'), 'Open')
  screen.getByText('Page 1 of 2')
  screen.getByText('0 selected')
}, { stage: 2 })

test('leaves a page that no longer exists', async () => {
  start(make(12))
  await user.selectOptions(screen.getByLabelText('Status'), 'Open')
  await press('Next')
  await user.click(box('Select page'))
  await press('Mark as paid')
  screen.getByText('Page 1 of 1')
  expect(ids().length, 'rows').toBe(10)
}, { stage: 2 })

test('selection survives sorting, and empty tables are fine', async () => {
  start(make(12))
  await user.click(box('Select T-1'))
  await press('Amount')
  await press(/^Amount/)
  screen.getByText('1 selected')
  await press('Next')
  expect(box('Select T-1').checked).toBe(true)
  await user.click(box('Select page'))
  await user.click(box('Select page'))
  screen.getByText('0 selected')
  await user.selectOptions(screen.getByLabelText('Status'), 'Overdue')
  screen.getByText('Page 1 of 1')
  expect([box('Select page').checked, screen.getByRole('button', { name: 'Next' }).disabled]).toEqual([false, true])
}, { stage: 2, hidden: true })
