const HEADLINE = 'Rain stops play'
/** Two desks. Every message waits until a check delivers it. */
function start() {
  const desks = {}
  mount({
    'line.ts': {
      join(person, hear) {
        const desk = { sent: [], hear: (message) => hear({ ...message }) }
        desks[person] = desk
        ;[...HEADLINE].forEach((letter, i) => hear({ type: 'insert', id: `${i + 1}-desk`, after: i ? `${i}-desk` : '', letter }))
        return { send: (message) => { desk.sent.push({ ...message }) }, leave() {} }
      },
    },
  })
  return desks
}
const field = (person) => screen.getByLabelText(`Headline of ${person}`)
const texts = () => [field('Meera').value, field('Kabir').value]
const show = (...expected) => waitFor(() => expect(texts(), 'the headlines of Meera and Kabir').toEqual(expected))
const both = (text) => show(text, text)
const undo = (person) => screen.getByRole('button', { name: `Undo of ${person}` })
const settle = () => sleep(30)
async function write(person, value) {
  fireEvent.change(field(person), { target: { value } })
  await waitFor(() => expect(field(person).value, `the headline of ${person}`).toBe(value))
}
/** Brings everything that one has sent to the other. */
function deliver(desks, from, to, inOrder = (messages) => messages) {
  for (const message of inOrder(desks[from].sent.splice(0))) desks[to].hear(message)
}
function exchange(desks) {
  const [meera, kabir] = [desks.Meera.sent.splice(0), desks.Kabir.sent.splice(0)]
  for (const message of kabir) desks.Meera.hear(message)
  for (const message of meera) desks.Kabir.hear(message)
}

test('what you write is there at once, and goes out letter by letter', async () => {
  const desks = start()
  await both(HEADLINE)
  await write('Meera', 'Rain stops play!!')
  expect(desks.Meera.sent, 'what Meera has sent').toEqual([
    { type: 'insert', id: '16-Meera', after: '15-desk', letter: '!' },
    { type: 'insert', id: '17-Meera', after: '16-Meera', letter: '!' },
  ])
  await write('Meera', 'Rain stops play!')
  expect(desks.Meera.sent.slice(2), 'what Meera has sent afterwards').toEqual([{ type: 'remove', id: '17-Meera' }])
})

test('two people, two places', async () => {
  const desks = start()
  await both(HEADLINE)
  await write('Meera', 'Heavy Rain stops play')
  await write('Kabir', 'Rain stops play in Pune')
  exchange(desks)
  await both('Heavy Rain stops play in Pune')
})

test('two people, the same place', async () => {
  const desks = start()
  await both(HEADLINE)
  await write('Meera', 'Rain stops play today')
  await write('Kabir', 'Rain stops play again')
  exchange(desks)
  await both('Rain stops play today again')
})

test('one takes a word away, and the other one writes after it', async () => {
  const desks = start()
  await both(HEADLINE)
  await write('Meera', 'Rain play')
  await write('Kabir', 'Rain stops all play')
  exchange(desks)
  await both('Rain all play')
})

test('the messages arrive the other way round', async () => {
  const desks = start()
  await both(HEADLINE)
  await write('Meera', 'Heavy Rain stops play')
  await write('Meera', 'Heavy Rain ends play')
  const messages = desks.Meera.sent.splice(0).reverse()
  desks.Kabir.hear(messages.shift())
  await settle()
  expect(field('Kabir').value, 'the headline of Kabir, while the letters before are missing').toBe(HEADLINE)
  for (const message of messages) desks.Kabir.hear(message)
  await both('Heavy Rain ends play')
}, { hidden: true })

test('a message comes twice, and a removal comes before its letter', async () => {
  const desks = start()
  await both(HEADLINE)
  await write('Meera', 'Rain stops play!?')
  await write('Meera', 'Rain stops play!')
  const [first, second, removal] = desks.Meera.sent
  for (const message of [first, first, removal, second, second, first]) desks.Kabir.hear(message)
  await settle()
  await both('Rain stops play!')
}, { hidden: true })

test('a new number is larger than every number that was heard', async () => {
  const desks = start()
  await both(HEADLINE)
  desks.Kabir.hear({ type: 'insert', id: '40-Zoya', after: '15-desk', letter: '?' })
  await show(HEADLINE, 'Rain stops play?')
  await write('Kabir', 'Rain stops play?!')
  expect(desks.Kabir.sent, 'what Kabir has sent').toEqual([{ type: 'insert', id: '41-Kabir', after: '40-Zoya', letter: '!' }])
}, { hidden: true })

test('somebody writes into the middle of a word', async () => {
  const desks = start()
  await both(HEADLINE)
  for (const text of ['Rain stops a play', 'Rain stops a big play', 'Rain stops a very big play', 'Rain stops a very, very big play']) await write('Meera', text)
  deliver(desks, 'Meera', 'Kabir')
  await both('Rain stops a very, very big play')
  await write('Kabir', 'Rain stops a very, very bright play')
  deliver(desks, 'Kabir', 'Meera')
  await both('Rain stops a very, very bright play')
}, { hidden: true })

test('the cursor stays where it was', async () => {
  const desks = start()
  await both(HEADLINE)
  field('Kabir').focus()
  field('Kabir').setSelectionRange(10, 10)
  await write('Meera', 'Heavy Rain stops play')
  await write('Meera', 'Heavy Rain stops play today')
  deliver(desks, 'Meera', 'Kabir')
  await both('Heavy Rain stops play today')
  await settle()
  expect([field('Kabir').selectionStart, field('Kabir').selectionEnd], 'the cursor of Kabir, which was after “stops”').toEqual([16, 16])
}, { hidden: true })

test('Undo takes back only what you have written', async () => {
  const desks = start()
  await both(HEADLINE)
  expect(undo('Meera').disabled, 'whether Undo is disabled at the beginning').toBe(true)
  await write('Meera', 'Heavy Rain stops play')
  await write('Kabir', 'Rain stops play in Pune')
  exchange(desks)
  await both('Heavy Rain stops play in Pune')
  fireEvent.click(undo('Meera'))
  await show('Rain stops play in Pune', 'Heavy Rain stops play in Pune')
  deliver(desks, 'Meera', 'Kabir')
  await both('Rain stops play in Pune')
}, { stage: 2 })

test('Undo brings back what you have taken away', async () => {
  const desks = start()
  await both(HEADLINE)
  await write('Meera', 'Rain ends play')
  await write('Kabir', 'Rain stops play in Pune')
  exchange(desks)
  await both('Rain ends play in Pune')
  fireEvent.click(undo('Meera'))
  await show('Rain stops play in Pune', 'Rain ends play in Pune')
  deliver(desks, 'Meera', 'Kabir')
  await both('Rain stops play in Pune')
}, { stage: 2 })

test('Undo goes back step by step', async () => {
  const desks = start()
  await both(HEADLINE)
  await write('Meera', 'Heavy Rain stops play')
  await write('Meera', HEADLINE)
  fireEvent.click(undo('Meera'))
  await show('Heavy Rain stops play', HEADLINE)
  fireEvent.click(undo('Meera'))
  await show(HEADLINE, HEADLINE)
  expect(undo('Meera').disabled, 'whether Undo is disabled at the end').toBe(true)
  deliver(desks, 'Meera', 'Kabir')
  await settle()
  await both(HEADLINE)
}, { stage: 2, hidden: true })

test('Undo, after somebody else has taken it away', async () => {
  const desks = start()
  await both(HEADLINE)
  await write('Meera', 'Heavy Rain stops play')
  deliver(desks, 'Meera', 'Kabir')
  await both('Heavy Rain stops play')
  await write('Kabir', 'Rain stops play!')
  deliver(desks, 'Kabir', 'Meera')
  await both('Rain stops play!')
  fireEvent.click(undo('Meera'))
  await settle()
  deliver(desks, 'Meera', 'Kabir')
  await settle()
  await both('Rain stops play!')
}, { stage: 2, hidden: true })
