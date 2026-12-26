const cards = [['a', 'To do'], ['b', 'To do'], ['c', 'To do'], ['d', 'Doing'], ['e', 'Doing']].map(([id, column]) => ({ id, column, title: `Card ${id.toUpperCase()}` }))
function start(work = async () => {}) {
  const calls = []
  mount({ 'data.ts': { cards }, 'api.ts': { moveCard: (...args) => { calls.push(args); return work(...args) } } })
  return calls
}
const column = (name) => screen.getByRole('list', { name })
const card = (letter) => screen.getByText(`Card ${letter}`).closest('li, [role=listitem]')
const board = () => ['To do', 'Doing', 'Done'].map((name) => within(column(name)).queryAllByRole('listitem').map((c) => c.textContent.match(/Card (\w)/)[1]).join('')).join(' ')

// What a browser sends while somebody drags with the mouse.
async function drag(letter, target) {
  const data = {}
  const dataTransfer = { setData: (type, value) => void (data[type] = value), getData: (type) => data[type] ?? '', effectAllowed: 'all', dropEffect: 'move' }
  const send = (type, element) => fireEvent(element, Object.defineProperty(new Event(type, { bubbles: true, cancelable: true }), 'dataTransfer', { value: dataTransfer }))
  const from = card(letter)
  if (from.getAttribute('draggable') === 'true' && send('dragstart', from)) {
    send('dragenter', target)
    // The browser sends "drop" only if somebody has allowed it.
    if (!send('dragover', target)) send('drop', target)
  }
  send('dragend', from)
  await sleep(40)
}

test('a card moves to another column', async () => {
  const calls = start()
  expect(board(), 'board').toBe('abc de '.toUpperCase())
  await drag('A', column('Done'))
  expect(board(), 'at the end of Done').toBe('BC DE A')
  await drag('B', card('E'))
  expect(board(), 'in front of E').toBe('C DBE A')
  expect(calls, 'calls of moveCard').toEqual([['a', 'Done', 0], ['b', 'Doing', 1]])
})

test('a card moves in its own column', async () => {
  const calls = start()
  await drag('A', card('C'))
  expect(board(), 'A in front of C').toBe('BAC DE ')
  await drag('C', card('B'))
  expect(board(), 'C in front of B').toBe('CBA DE ')
  expect(calls, 'calls of moveCard').toEqual([['a', 'To do', 1], ['c', 'To do', 0]])
})

test('the board does not wait for the server', async () => {
  start(() => new Promise(() => {}))
  await drag('D', column('Done'))
  expect(board(), 'board').toBe('ABC E D')
  expect([card('D').getAttribute('aria-busy'), card('D').getAttribute('draggable')], 'aria-busy and draggable of the card').toEqual(['true', 'false'])
  expect(card('E').getAttribute('draggable'), 'draggable of another card').toBe('true')
})

test('only the failed card goes back', async () => {
  let refuse
  start(async (id) => { if (id === 'a') await new Promise((_, no) => { refuse = () => no(new Error('no')) }) })
  await drag('A', column('Done'))
  await drag('B', column('Doing'))
  expect(board(), 'before the answer').toBe('C DEB A')
  refuse?.()
  expect((await screen.findByRole('alert')).textContent, 'alert').toBe('Could not move Card A')
  expect(board(), 'after the failure').toBe('AC DEB ')
  await waitFor(() => expect(card('A').getAttribute('draggable'), 'draggable afterwards').toBe('true'))
  await drag('C', column('Done'))
  expect(screen.queryByRole('alert'), 'alert after the next move').toBe(null)
})

test('nothing is sent for nothing', async () => {
  const calls = start()
  await drag('C', column('To do'))
  await drag('A', card('B'))
  await drag('D', card('D'))
  expect([board(), calls.length]).toEqual(['ABC DE ', 0])
  await drag('A', column('To do'))
  expect([board(), calls]).toEqual(['BCA DE ', [['a', 'To do', 2]]])
}, { hidden: true })

const keys = async (letter, text) => { card(letter).focus(); await user.keyboard(text) }
const said = () => screen.getByRole('status').textContent
const hasFocus = (letter) => expect(document.activeElement?.textContent.includes(`Card ${letter}`) && document.activeElement !== document.body, `focus on card ${letter}`).toBe(true)

test('the keyboard carries a card', async () => {
  const calls = start()
  await keys('A', ' ')
  expect([card('A').getAttribute('aria-grabbed'), said()], 'after picking up').toEqual(['true', 'Card A picked up'])
  await user.keyboard('{ArrowDown}')
  expect([board(), said()], 'one down').toEqual(['BAC DE ', 'Card A: To do, 2 of 3'])
  await user.keyboard('{ArrowRight}')
  expect([board(), said()], 'one to the right').toEqual(['BC DAE ', 'Card A: Doing, 2 of 3'])
  hasFocus('A')
  expect(calls.length, 'calls on the way').toBe(0)
  await user.keyboard(' ')
  expect([said(), calls], 'after putting down').toEqual(['Card A put down', [['a', 'Doing', 1]]])
  hasFocus('A')
}, { stage: 2 })

test('Escape brings a card back', async () => {
  const calls = start()
  await keys('C', ' {ArrowRight}{ArrowRight}')
  expect([board(), said()], 'on the way').toEqual(['AB DE C', 'Card C: Done, 1 of 1'])
  await user.keyboard('{Escape}')
  expect([board(), said(), calls.length], 'after Escape').toEqual(['ABC DE ', 'Card C is back', 0])
  hasFocus('C')
}, { stage: 2 })

test('the edges of the board', async () => {
  const calls = start()
  await keys('C', '{ArrowUp}')
  expect(board()).toBe('ABC DE ')
  await user.keyboard(' {ArrowLeft}{ArrowDown}{ArrowRight}')
  expect(board()).toBe('AB DEC ')
  await user.keyboard('{ArrowDown}{ArrowUp}{ArrowUp}{ArrowUp}')
  expect(board()).toBe('AB CDE ')
  await user.keyboard('{ArrowLeft}{ArrowDown}{ArrowDown}{ArrowDown} ')
  expect([board(), calls.length]).toEqual(['ABC DE ', 0])
  hasFocus('C')
}, { stage: 2, hidden: true })
