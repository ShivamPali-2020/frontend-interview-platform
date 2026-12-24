function start(work = async () => ['London', 'Londrina']) {
  const calls = []
  mount({ 'api.ts': { searchCities: (text, signal) => { calls.push({ text, signal }); return work(text) } } })
  return calls
}
const field = () => screen.getByRole('combobox', { name: 'City' })
const options = () => screen.queryAllByRole('option').map((o) => o.textContent)
const texts = (calls) => calls.map((c) => c.text)

test('searches once, after typing stops', async () => {
  const calls = start()
  await user.type(field(), ' lon ')
  expect(calls.length, 'searches while typing').toBe(0)
  await screen.findByRole('option', { name: 'London' })
  expect(texts(calls), 'searches').toEqual(['lon'])
  expect(options(), 'suggestions').toEqual(['London', 'Londrina'])
})

test('shows waiting, empty and failed searches', async () => {
  start(async (text) => { await sleep(80); if (text === 'err') throw new Error('x'); return [] })
  await user.type(field(), 'zz')
  await screen.findByText('Searching…')
  await screen.findByText('No cities found')
  expect(screen.queryByText('Searching…'), 'waiting text').toBe(null)
  await user.clear(field())
  await user.type(field(), 'err')
  expect((await screen.findByRole('alert')).textContent, 'alert').toBe('Could not load cities')
})

test('an old answer does not replace a newer one', async () => {
  const calls = start(async (text) => { await sleep(text === 'lo' ? 700 : 20); return [`${text} city`] })
  await user.type(field(), 'lo')
  await waitFor(() => expect(calls.length, 'searches').toBe(1))
  await user.type(field(), 'n')
  await screen.findByRole('option', { name: 'lon city' })
  await sleep(500)
  expect(options(), 'suggestions').toEqual(['lon city'])
})

test('choosing fills the field and closes the list', async () => {
  const calls = start()
  await user.type(field(), 'lon')
  await user.click(await screen.findByRole('option', { name: 'Londrina' }))
  expect(field().value, 'field').toBe('Londrina')
  await sleep(400)
  expect(screen.queryByRole('listbox'), 'list').toBe(null)
  expect(calls.length, 'searches').toBe(1)
})

test('short texts show nothing', async () => {
  const calls = start()
  await user.type(field(), 'l ')
  await sleep(400)
  expect(calls.length).toBe(0)
  await user.type(field(), '{Backspace}on')
  await screen.findByRole('listbox')
  await user.type(field(), '{Backspace}{Backspace}')
  await waitFor(() => expect(screen.queryByRole('listbox')).toBe(null))
}, { hidden: true })

test('an old failure does not replace newer results', async () => {
  const calls = start(async (text) => { if (text === 'lo') { await sleep(600); throw new Error('late') } return ['London'] })
  await user.type(field(), 'lo')
  await waitFor(() => expect(calls.length).toBe(1))
  await user.type(field(), 'n')
  await screen.findByRole('option', { name: 'London' })
  await sleep(400)
  expect(screen.queryByRole('alert')).toBe(null)
  expect(options()).toEqual(['London'])
}, { hidden: true })

const activeOption = () => document.getElementById(field().getAttribute('aria-activedescendant') ?? '')?.textContent

test('arrows and Enter choose a suggestion', async () => {
  start()
  await user.type(field(), 'lon')
  await screen.findByRole('listbox')
  await user.keyboard('{ArrowDown}')
  expect(activeOption(), 'active suggestion').toBe('London')
  expect(screen.getByRole('option', { selected: true }).textContent, 'selected option').toBe('London')
  await user.keyboard('{ArrowDown}{ArrowDown}')
  expect(activeOption(), 'after wrapping').toBe('London')
  await user.keyboard('{ArrowUp}{Enter}')
  expect(field().value, 'field').toBe('Londrina')
  expect(document.activeElement === field(), 'field has focus').toBe(true)
}, { stage: 2 })

test('Escape closes the list and typing opens it', async () => {
  start()
  await user.type(field(), 'lon')
  await screen.findByRole('listbox')
  expect(field().getAttribute('aria-expanded'), 'aria-expanded while open').toBe('true')
  await user.keyboard('{Escape}')
  expect(screen.queryByRole('listbox'), 'list').toBe(null)
  expect([field().value, field().getAttribute('aria-expanded')], 'field and aria-expanded').toEqual(['lon', 'false'])
  await user.keyboard('d')
  await screen.findByRole('listbox')
}, { stage: 2 })

test('remembers results', async () => {
  const calls = start(async (text) => [`${text} city`])
  await user.type(field(), 'lon')
  await screen.findByRole('option', { name: 'lon city' })
  await user.type(field(), 'd')
  await screen.findByRole('option', { name: 'lond city' })
  await user.type(field(), '{Backspace}')
  await screen.findByRole('option', { name: 'lon city' })
  await sleep(400)
  expect(texts(calls), 'searches').toEqual(['lon', 'lond'])
}, { stage: 2 })

test('failures are tried again, and Enter needs an active suggestion', async () => {
  let fail = true
  const calls = start(async () => { if (fail) throw new Error('x'); return ['London'] })
  await user.type(field(), 'lon')
  await screen.findByRole('alert')
  fail = false
  await user.type(field(), 'd')
  await screen.findByRole('option')
  await user.type(field(), '{Backspace}')
  await waitFor(() => expect(texts(calls)).toEqual(['lon', 'lond', 'lon']))
  await screen.findByRole('option')
  await user.keyboard('{Enter}')
  expect(field().value).toBe('lon')
}, { stage: 2, hidden: true })

test('aborts requests that are no longer wanted', async () => {
  const calls = start(async (text) => { await sleep(text === 'lo' ? 500 : 10); return ['London'] })
  await user.type(field(), 'lo')
  await waitFor(() => expect(calls.length).toBe(1))
  expect(calls[0].signal?.aborted).toBe(false)
  await user.type(field(), 'n')
  expect(calls[0].signal?.aborted).toBe(true)
  await screen.findByRole('option')
  await user.keyboard('{ArrowDown}')
  await user.type(field(), 'd')
  await waitFor(() => expect(field().hasAttribute('aria-activedescendant')).toBe(false))
}, { stage: 2, hidden: true })
