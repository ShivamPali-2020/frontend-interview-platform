const NAMES = ['Pantoprazole 40', 'Paracetamol 500', 'Paracetamol 650', 'Paraffin cream', 'Penicillin V', 'Prednisolone 5']
const answer = (text, names = NAMES) => {
  const found = names.filter((name) => name.toLowerCase().startsWith(text))
  return { items: found.slice(0, 3).map((name) => ({ id: NAMES.indexOf(name), name })), complete: found.length <= 3 }
}
function start(work = async (text) => answer(text), more = {}) {
  const asked = []
  mount({ 'api.ts': { suggest: (text) => { asked.push(text); return work(text) }, ...more } })
  return asked
}
const type = (text) => fireEvent.change(screen.getByLabelText('Medicine'), { target: { value: text } })
const names = () => screen.queryAllByRole('listitem').map((item) => item.textContent)
const shows = (expected) => waitFor(() => expect(names(), 'the list').toEqual(expected))
/** Long enough for React, and much shorter than the pause. */
const moment = () => sleep(40)

test('asks once, after the letters have rested', async () => {
  const asked = start()
  for (const text of ['p', 'pa', 'par']) { type(text); await sleep(30) }
  expect(asked.length, 'questions while typing').toBe(0)
  await shows(['Paracetamol 500', 'Paracetamol 650', 'Paraffin cream'])
  expect(asked, 'questions').toEqual(['par'])
  expect(screen.getByRole('list', { name: 'Suggestions' }).children.length, 'suggestions').toBe(3)
})

test('says when it searches, finds nothing, or fails', async () => {
  start(async (text) => { await sleep(100); if (text === 'err') throw new Error('x'); return answer(text) })
  type('zz')
  await screen.findByText('Searching…')
  await screen.findByText('No medicine found')
  expect(screen.queryByText('Searching…'), 'Searching…').toBe(null)
  type('err')
  expect((await screen.findByRole('alert')).textContent, 'the alert').toBe('Suggestions are not available')
  expect(names(), 'the list').toEqual([])
})

test('a late answer for other letters is not shown', async () => {
  const asked = start(async (text) => { await sleep(text === 'pan' ? 700 : 20); return answer(text) })
  type('pan')
  await waitFor(() => expect(asked, 'questions').toEqual(['pan']))
  type('pre')
  await shows(['Prednisolone 5'])
  await sleep(600)
  expect(names(), 'the list after the late answer').toEqual(['Prednisolone 5'])
})

test('an answered question is there at once, and not asked again', async () => {
  const asked = start()
  type('pan')
  await shows(['Pantoprazole 40'])
  type('pen')
  await shows(['Penicillin V'])
  type('pan')
  await moment()
  expect(names(), 'the list right after typing').toEqual(['Pantoprazole 40'])
  await sleep(300)
  expect(asked, 'questions').toEqual(['pan', 'pen'])
})

test('a complete answer also answers longer texts', async () => {
  const asked = start()
  type('para')
  await shows(['Paracetamol 500', 'Paracetamol 650', 'Paraffin cream'])
  type('parac')
  await moment()
  expect(names(), 'the list right after typing').toEqual(['Paracetamol 500', 'Paracetamol 650'])
  await sleep(300)
  expect(asked, 'questions').toEqual(['para'])
})

test('capitals and spaces make no new question', async () => {
  const asked = start()
  type('  PEN ')
  await shows(['Penicillin V'])
  type('pen')
  await sleep(300)
  expect(names(), 'the list').toEqual(['Penicillin V'])
  expect(asked, 'questions').toEqual(['pen'])
}, { hidden: true })

test('an answer that was cut off is not narrowed', async () => {
  const asked = start()
  type('p')
  await shows(['Pantoprazole 40', 'Paracetamol 500', 'Paracetamol 650'])
  type('pre')
  await moment()
  expect(screen.queryByText('No medicine found'), 'No medicine found').toBe(null)
  await shows(['Prednisolone 5'])
  expect(asked, 'questions').toEqual(['p', 'pre'])
}, { hidden: true })

test('nothing found is a complete answer, too', async () => {
  const asked = start()
  type('x')
  await screen.findByText('No medicine found')
  type('xy')
  await moment()
  expect(!!screen.queryByText('No medicine found'), 'No medicine found').toBe(true)
  await sleep(300)
  expect(asked, 'questions').toEqual(['x'])
}, { hidden: true })

test('a failure is not kept', async () => {
  let down = true
  const asked = start(async (text) => { if (down) throw new Error('x'); return answer(text) })
  type('pen')
  await screen.findByRole('alert')
  type('pe')
  await screen.findByRole('alert')
  down = false
  type('pen')
  await moment()
  expect(screen.queryByRole('alert'), 'the alert after typing on').toBe(null)
  await shows(['Penicillin V'])
  expect(asked, 'questions').toEqual(['pen', 'pe', 'pen'])
}, { hidden: true })

test('an empty field shows nothing, whatever arrives', async () => {
  const asked = start(async (text) => { await sleep(150); return answer(text) })
  type('pen')
  await waitFor(() => expect(asked.length, 'questions').toBe(1))
  type('  ')
  await sleep(450)
  expect(names(), 'the list').toEqual([])
  expect(screen.queryByText('Searching…') ?? screen.queryByText('No medicine found') ?? screen.queryByRole('alert'), 'a message').toBe(null)
  expect(asked, 'questions').toEqual(['pen'])
}, { hidden: true })

const recalled = NAMES.filter((name) => name !== 'Paracetamol 650')

test('an old answer is shown at once, and then replaced', async () => {
  let names_ = NAMES
  const asked = start(async (text) => { await sleep(100); return answer(text, names_) }, { FRESH_FOR: 150 })
  type('parac')
  await shows(['Paracetamol 500', 'Paracetamol 650'])
  type('pen')
  await shows(['Penicillin V'])
  names_ = recalled
  type('parac')
  await moment()
  expect(names(), 'the list right after typing').toEqual(['Paracetamol 500', 'Paracetamol 650'])
  expect(screen.queryByText('Searching…'), 'Searching…').toBe(null)
  await shows(['Paracetamol 500'])
  expect(asked, 'questions').toEqual(['parac', 'pen', 'parac'])
}, { stage: 2 })

test('if the new question fails, the old list stays', async () => {
  let down = false
  const asked = start(async (text) => { if (down) throw new Error('x'); return answer(text) }, { FRESH_FOR: 50 })
  type('pan')
  await shows(['Pantoprazole 40'])
  down = true
  type('')
  await sleep(80)
  type('pan')
  await waitFor(() => expect(asked.length, 'questions').toBe(2))
  await sleep(80)
  expect(names(), 'the list').toEqual(['Pantoprazole 40'])
  expect(screen.queryByRole('alert'), 'an alert').toBe(null)
}, { stage: 2 })

test('a fresh answer is not asked again', async () => {
  const asked = start(undefined, { FRESH_FOR: 5000 })
  type('para')
  await shows(['Paracetamol 500', 'Paracetamol 650', 'Paraffin cream'])
  type('par')
  await waitFor(() => expect(asked, 'questions').toEqual(['para', 'par']))
  type('para')
  await sleep(350)
  type('paraf')
  await sleep(350)
  expect(names(), 'the list').toEqual(['Paraffin cream'])
  expect(asked, 'questions').toEqual(['para', 'par'])
}, { stage: 2, hidden: true })

test('a list that was narrowed from an old answer is refreshed, too', async () => {
  let names_ = NAMES
  const asked = start(async (text) => answer(text, names_), { FRESH_FOR: 120 })
  type('para')
  await shows(['Paracetamol 500', 'Paracetamol 650', 'Paraffin cream'])
  names_ = recalled
  await sleep(150)
  type('parac')
  await moment()
  expect(names(), 'the list right after typing').toEqual(['Paracetamol 500', 'Paracetamol 650'])
  await shows(['Paracetamol 500'])
  expect(asked, 'questions').toEqual(['para', 'parac'])
}, { stage: 2, hidden: true })
