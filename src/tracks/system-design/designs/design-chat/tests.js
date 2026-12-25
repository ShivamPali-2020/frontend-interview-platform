/** A line that does nothing by itself. `disk` is what an earlier page has left behind. */
function start({ disk = '[]' } = {}) {
  const lines = []
  const asked = []
  const saved = { text: disk }
  let count = 0
  mount({
    'line.ts': {
      WAIT: 60,
      connect(on) {
        const line = { ...on, sent: [], send: (message) => line.sent.push({ id: message.id, text: message.text }), close() {}, hang: on.close }
        lines.push(line)
        return { send: line.send, close: line.close }
      },
      newId: () => `id-${++count}`,
      disk: { read: () => saved.text, write: (text) => { saved.text = text } },
      since: (seq) => new Promise((resolve) => { asked.push({ seq, answer: resolve }) }),
    },
  })
  return { lines, asked, saved }
}
const items = () => screen.queryAllByRole('listitem')
const item = (text) => items().find((li) => li.textContent.includes(text))
const stateOf = (text) => ['Waiting', 'Sent', 'Delivered'].find((state) => item(text)?.textContent.includes(state)) ?? 'none'
const order = (...texts) => items().map((li) => texts.find((text) => li.textContent.includes(text)) ?? li.textContent)
const settle = () => sleep(30)
function write(text) {
  fireEvent.change(screen.getByLabelText('Message'), { target: { value: text } })
  fireEvent.click(screen.getByRole('button', { name: 'Send' }))
}
async function nextLine(lines, n) {
  await waitFor(() => expect(lines.length, 'lines that were opened').toBe(n))
  lines[n - 1].open()
  await settle()
  return lines[n - 1]
}

test('a message waits until the server has it', async () => {
  const { lines } = start()
  const line = await nextLine(lines, 1)
  write('I feel better')
  await settle()
  expect(stateOf('I feel better'), 'the state right after sending').toBe('Waiting')
  expect(screen.getByLabelText('Message').value, 'the field').toBe('')
  expect(line.sent, 'what was sent').toEqual([{ id: 'id-1', text: 'I feel better' }])
  line.down({ type: 'saved', id: 'id-1', seq: 1 })
  await waitFor(() => expect(stateOf('I feel better'), 'the state after saved').toBe('Sent'))
  line.down({ type: 'delivered', id: 'id-1' })
  await waitFor(() => expect(stateOf('I feel better'), 'the state after delivered').toBe('Delivered'))
})

test('what is written in the lift leaves when there is a line', async () => {
  const { lines } = start()
  await waitFor(() => expect(lines.length, 'lines that were opened').toBe(1))
  expect(!!screen.queryByText('Connecting…'), 'Connecting…').toBe(true)
  write('I am in the lift')
  write('Two minutes')
  await settle()
  expect([stateOf('I am in the lift'), stateOf('Two minutes')], 'states').toEqual(['Waiting', 'Waiting'])
  expect(lines[0].sent.length, 'messages sent without a line').toBe(0)
  await nextLine(lines, 1)
  expect(lines[0].sent.map(({ text }) => text), 'what was sent').toEqual(['I am in the lift', 'Two minutes'])
  expect(screen.queryByText('Connecting…'), 'Connecting…').toBe(null)
})

test('without a confirmation, the same message is sent again', async () => {
  const { lines } = start()
  const first = await nextLine(lines, 1)
  write('Allergic to penicillin')
  await settle()
  first.hang()
  const second = await nextLine(lines, 2)
  expect(second.sent, 'what the second line sent').toEqual([{ id: 'id-1', text: 'Allergic to penicillin' }])
  expect(items().length, 'messages in the list').toBe(1)
})

test('a message from the clinic is there once', async () => {
  const { lines } = start()
  const line = await nextLine(lines, 1)
  line.down({ type: 'message', id: 'c-1', seq: 1, text: 'How do you feel?' })
  line.down({ type: 'message', id: 'c-1', seq: 1, text: 'How do you feel?' })
  await waitFor(() => expect(items().length, 'messages in the list').toBe(1))
  await settle()
  expect(items().length, 'messages in the list').toBe(1)
  expect(stateOf('How do you feel?'), 'the state of a message from the clinic').toBe('none')
})

test('a late confirmation makes nothing worse', async () => {
  const { lines } = start()
  const line = await nextLine(lines, 1)
  write('Thank you')
  await settle()
  line.down({ type: 'delivered', id: 'id-1' })
  await waitFor(() => expect(stateOf('Thank you'), 'the state after delivered').toBe('Delivered'))
  line.down({ type: 'saved', id: 'id-1', seq: 1 })
  await settle()
  expect(stateOf('Thank you'), 'the state after a late saved').toBe('Delivered')
}, { hidden: true })

test('only what is not confirmed is sent again', async () => {
  const { lines } = start()
  const first = await nextLine(lines, 1)
  for (const text of ['One', 'Two', 'Three']) write(text)
  await settle()
  first.down({ type: 'saved', id: 'id-2', seq: 1 })
  await settle()
  first.hang()
  await waitFor(() => expect(!!screen.queryByText('Connecting…'), 'Connecting… after the line is gone').toBe(true))
  const second = await nextLine(lines, 2)
  expect(second.sent.map(({ text }) => text), 'what the second line sent').toEqual(['One', 'Three'])
}, { hidden: true })

test('what waits survives a restart, and what is confirmed does not wait', async () => {
  const { lines, saved } = start()
  const line = await nextLine(lines, 1)
  write('Already there')
  write('Still waiting')
  await settle()
  line.down({ type: 'saved', id: 'id-1', seq: 1 })
  await settle()
  const again = start({ disk: saved.text })
  await waitFor(() => expect(again.lines.length, 'lines after the restart').toBe(1))
  expect(stateOf('Still waiting'), 'the state after the restart').toBe('Waiting')
  await nextLine(again.lines, 1)
  expect(again.lines[0].sent, 'what was sent after the restart').toEqual([{ id: 'id-2', text: 'Still waiting' }])
}, { hidden: true })

test('nothing is not a message', async () => {
  const { lines } = start()
  const line = await nextLine(lines, 1)
  write('')
  write('   ')
  await settle()
  expect([line.sent.length, items().length], 'sent, and in the list').toEqual([0, 0])
}, { hidden: true })

test('the list follows the numbers of the server', async () => {
  const { lines, asked } = start()
  const line = await nextLine(lines, 1)
  asked[0]?.answer([])
  write('My question')
  await settle()
  line.down({ type: 'message', id: 'c-1', seq: 1, text: 'Hello' })
  await waitFor(() => expect(order('My question', 'Hello'), 'the list').toEqual(['Hello', 'My question']))
  line.down({ type: 'message', id: 'c-3', seq: 3, text: 'My answer' })
  line.down({ type: 'saved', id: 'id-1', seq: 2 })
  await waitFor(() => expect(order('My question', 'Hello', 'My answer'), 'the list').toEqual(['Hello', 'My question', 'My answer']))
}, { stage: 2 })

test('a hole is found and filled', async () => {
  const { lines, asked } = start()
  const line = await nextLine(lines, 1)
  asked[0]?.answer([])
  line.down({ type: 'message', id: 'c-1', seq: 1, text: 'Here are your tablets' })
  await settle()
  expect(screen.queryByText('A message is missing…'), 'the hint without a hole').toBe(null)
  line.down({ type: 'message', id: 'c-3', seq: 3, text: 'Take two of them' })
  await screen.findByText('A message is missing…')
  await waitFor(() => expect(asked.at(-1)?.seq, 'the number in since()').toBe(1))
  asked.at(-1).answer([{ type: 'message', id: 'c-2', seq: 2, text: 'Not the red ones' }, { type: 'message', id: 'c-3', seq: 3, text: 'Take two of them' }])
  await waitFor(() => expect(order('Here are your tablets', 'Not the red ones', 'Take two of them'), 'the list').toEqual(['Here are your tablets', 'Not the red ones', 'Take two of them']))
  expect(screen.queryByText('A message is missing…'), 'the hint').toBe(null)
}, { stage: 2 })

test('for one hole, it asks once', async () => {
  const { lines, asked } = start()
  const line = await nextLine(lines, 1)
  asked[0]?.answer([])
  await settle()
  const before = asked.length
  for (const seq of [1, 3, 4, 5]) { line.down({ type: 'message', id: `c-${seq}`, seq, text: `Sentence ${seq}` }); await settle() }
  expect(asked.slice(before).map(({ seq }) => seq), 'questions for the hole').toEqual([1])
}, { stage: 2, hidden: true })

test('after a break, it asks for what it has missed', async () => {
  const { lines, asked } = start()
  const first = await nextLine(lines, 1)
  asked[0]?.answer([])
  first.down({ type: 'message', id: 'c-1', seq: 1, text: 'Good morning' })
  first.down({ type: 'message', id: 'c-2', seq: 2, text: 'Stop the old medicine' })
  await settle()
  const before = asked.length
  first.hang()
  await nextLine(lines, 2)
  expect(asked.slice(before).map(({ seq }) => seq), 'questions after the break').toEqual([2])
  asked.at(-1).answer([{ type: 'message', id: 'c-3', seq: 3, text: 'Take the new one' }])
  await waitFor(() => expect(items().length, 'messages in the list').toBe(3))
}, { stage: 2, hidden: true })

test('an own message that comes back is confirmed', async () => {
  const { lines, asked } = start()
  const first = await nextLine(lines, 1)
  asked[0]?.answer([])
  write('I am allergic')
  await settle()
  first.hang()
  await nextLine(lines, 2)
  asked.at(-1).answer([{ type: 'message', id: 'id-1', seq: 1, text: 'I am allergic' }])
  await waitFor(() => expect(stateOf('I am allergic'), 'the state').toBe('Sent'))
  expect(items().length, 'messages in the list').toBe(1)
  lines[1].hang()
  const third = await nextLine(lines, 3)
  expect(third.sent.length, 'what the third line sent').toBe(0)
}, { stage: 2, hidden: true })
