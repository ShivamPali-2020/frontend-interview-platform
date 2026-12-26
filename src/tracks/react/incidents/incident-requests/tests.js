/** Answers every request with one room, whose name says what was asked for. */
function start({ REFRESH = 60_000, wait = () => 10 } = {}) {
  const asked = []
  mount({
    'api.ts': {
      REFRESH,
      findRooms: async ({ city, guests, price }) => {
        const question = `${city} ${guests} ${price.join('-')}`
        asked.push(question)
        await sleep(wait(city))
        return [{ id: 1, name: `Room in ${question}`, city, beds: guests, price: price[1] }]
      },
    },
  })
  return asked
}
const choose = (name, value) => user.selectOptions(screen.getByRole('combobox', { name }), value)
/** As if somebody went to another tab, or came back. */
function look(visible) {
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: visible ? 'visible' : 'hidden' })
  Object.defineProperty(document, 'hidden', { configurable: true, value: !visible })
  fireEvent(document, new Event('visibilitychange', { bubbles: true }))
}
const lookAgain = () => {
  delete document.visibilityState
  delete document.hidden
}

test('asks once when the page opens', async () => {
  const asked = start()
  await waitFor(() => screen.getByText('Room in Goa 2 0-5000'))
  await sleep(300)
  expect(asked, 'requests').toEqual(['Goa 2 0-5000'])
})

test('asks once for every change of a filter', async () => {
  const asked = start()
  await choose('City', 'Kochi')
  await choose('Up to', '10000')
  await choose('Guests', '4')
  await waitFor(() => screen.getByText('Room in Kochi 4 0-10000'))
  await sleep(200)
  expect(asked, 'requests').toEqual(['Goa 2 0-5000', 'Kochi 2 0-5000', 'Kochi 2 0-10000', 'Kochi 4 0-10000'])
})

test('asks again after REFRESH, with the same filters', async () => {
  const asked = start({ REFRESH: 200 })
  await choose('City', 'Udaipur')
  await sleep(700)
  expect(asked.length, 'number of requests').toBeAtLeast(4)
  expect(asked.length, 'number of requests').toBeAtMost(7)
  expect(new Set(asked.slice(1)).size, 'different questions').toBe(1)
})

test('writing a note asks nobody', async () => {
  const asked = start()
  await user.type(screen.getByRole('textbox', { name: 'Notes for the trip' }), 'Sun cream')
  await sleep(150)
  expect(asked.length).toBe(1)
}, { hidden: true })

test('an answer that comes late does not replace a newer one', async () => {
  start({ wait: (city) => (city === 'Goa' ? 250 : 10) })
  await choose('City', 'Kochi')
  await sleep(400)
  screen.getByText('Room in Kochi 2 0-5000')
}, { hidden: true })

test('asks nobody while the page is hidden', async () => {
  const asked = start({ REFRESH: 100 })
  await sleep(30)
  look(false)
  await sleep(30)
  const before = asked.length
  await sleep(450)
  lookAgain()
  expect(asked.length - before, 'requests while nobody was looking').toBe(0)
}, { stage: 2 })

test('asks at once when somebody comes back', async () => {
  const asked = start({ REFRESH: 2000 })
  await sleep(50)
  look(false)
  await sleep(100)
  const before = asked.length
  look(true)
  await sleep(100)
  lookAgain()
  expect(asked.length - before, 'requests').toBe(1)
}, { stage: 2 })

test('and goes on after that, as before', async () => {
  const asked = start({ REFRESH: 150 })
  await sleep(30)
  for (let i = 0; i < 3; i++) {
    look(false)
    await sleep(20)
    look(true)
    await sleep(20)
  }
  const before = asked.length
  await sleep(500)
  lookAgain()
  expect(asked.length - before).toBeAtLeast(2)
  expect(asked.length - before).toBeAtMost(4)
}, { stage: 2, hidden: true })
