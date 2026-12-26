const [ARJUN, MEERA, INES] = ['Arjun Mehta', 'Meera Joshi', 'Ines Costa']
/** Everything that reaches the server, with the number of the customer. */
function start(UNDO_MS = 400) {
  const sent = []
  mount({ 'server.ts': { UNDO_MS, send: async (customer, text) => void sent.push([customer, text]) } })
  return sent
}
const open = (name) => user.click(within(screen.getByRole('navigation', { name: 'Customers' })).getByRole('button', { name }))
const field = () => screen.getByRole('textbox', { name: 'Your answer' })
const write = async (text) => {
  await user.type(field(), text)
  await user.click(screen.getByRole('button', { name: 'Send' }))
}
const conversation = (name) => within(screen.getByRole('region', { name: `Conversation with ${name}` }))
const takeBack = (name) => screen.queryByRole('button', { name: `Take back the answer to ${name}` })

test('an answer goes out after a moment', async () => {
  const sent = start()
  await write('Tomorrow')
  expect(sent, 'sent at once').toEqual([])
  await waitFor(() => expect(sent, 'sent').toEqual([[118, 'Tomorrow']]))
  await waitFor(() => conversation(ARJUN).getByText('Tomorrow'))
})

test('it goes to Arjun, also if the next conversation is open by then', async () => {
  const sent = start()
  await write('Hello Arjun')
  await open(MEERA)
  await waitFor(() => expect(sent.length, 'number of answers').toBe(1))
  expect(sent, 'sent').toEqual([[118, 'Hello Arjun']])
  await sleep(30)
  expect(conversation(MEERA).queryByText('Hello Arjun'), 'the answer in the conversation with Meera').toBe(null)
  await open(ARJUN)
  conversation(ARJUN).getByText('Hello Arjun')
})

test('can be taken back from another conversation', async () => {
  const sent = start()
  await write('Hello Arjun')
  await open(INES)
  expect(!!takeBack(ARJUN), 'the button names Arjun').toBe(true)
  await user.click(takeBack(ARJUN))
  await sleep(500)
  expect(sent, 'sent').toEqual([])
})

test('through several conversations and back', async () => {
  const sent = start(500)
  await open(INES)
  await write('Hello Ines')
  await open(ARJUN)
  await open(MEERA)
  await waitFor(() => expect(sent).toEqual([[130, 'Hello Ines']]))
  await open(INES)
  await waitFor(() => conversation(INES).getByText('Hello Ines'))
  expect(takeBack(INES)).toBe(null)
}, { hidden: true })

test('every conversation has its own draft', async () => {
  start()
  await user.type(field(), 'Hello Arj')
  await open(MEERA)
  expect(field().value, 'the field of Meera').toBe('')
  await user.type(field(), 'Yes, you can')
  await open(ARJUN)
  expect(field().value, 'the field of Arjun').toBe('Hello Arj')
  await open(MEERA)
  expect(field().value, 'the field of Meera, later').toBe('Yes, you can')
}, { stage: 2 })

test('two answers within three seconds', async () => {
  const sent = start(700)
  await write('Hello Arjun')
  await open(MEERA)
  await write('Hello Meera')
  await waitFor(() => expect(sent).toEqual([[118, 'Hello Arjun'], [121, 'Hello Meera']]), { timeout: 2000 })
}, { stage: 2 })

test('taking back one leaves the other', async () => {
  const sent = start(900)
  await write('Hello Arjun')
  await open(MEERA)
  await write('Hello Meera')
  await user.click(takeBack(ARJUN))
  expect(!!takeBack(MEERA)).toBe(true)
  await waitFor(() => expect(sent.length).toBe(1), { timeout: 2000 })
  await sleep(100)
  expect(sent).toEqual([[121, 'Hello Meera']])
}, { stage: 2, hidden: true })
