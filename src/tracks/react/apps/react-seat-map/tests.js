const hall = (...rows) => rows.map(([name, seats, view = 1, price = 100]) => ({ name, seats, view, price }))
const small = hall(['A', '..x...', 1, 400], ['B', '...._...', 2, 900])
let drawn = 0
function start(rows = small, MOST = 6) {
  mount({ 'data.ts': { rows, MOST, labelOf: (row, number) => { drawn++; return `${row}${number}` } } })
}
const button = (name) => screen.getByRole('button', { name })
const choose = async (...names) => { for (const name of names) await user.click(button(name)) }
const alerts = () => screen.queryAllByRole('alert').map((alert) => alert.textContent)
const chosen = () => screen.queryAllByRole('button', { pressed: true }).map((b) => b.textContent)

test('numbers the seats, without the aisle', async () => {
  start()
  const names = screen.getAllByRole('button').map((b) => b.getAttribute('aria-label') ?? b.textContent).filter((name) => /^[AB]\d$/.test(name))
  expect(names, 'seats').toEqual(['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7'])
  expect([button('A3').disabled, button('A4').disabled], 'A3 and A4 disabled').toEqual([true, false])
})

test('adds up what is chosen', async () => {
  start()
  screen.getByText('Choose your seats')
  expect(button('Book').disabled, 'Book disabled').toBe(true)
  await choose('B3', 'B4', 'A2', 'A1')
  screen.getByText('Your seats: A1, A2, B3, B4')
  screen.getByText('Total: ₹2,600')
  await choose('A2', 'A1')
  screen.getByText('Your seats: B3, B4')
  expect(chosen(), 'chosen seats').toEqual(['B3', 'B4'])
  await choose('Book')
  screen.getByText('Enjoy the film')
})

test('warns about a seat that stays alone', async () => {
  start()
  await choose('B2')
  expect([alerts(), button('Book').disabled], 'alerts, and Book disabled').toEqual([['B1 would stay alone'], true])
  await choose('B1')
  expect([alerts(), button('Book').disabled], 'after choosing B1 as well').toEqual([[], false])
  await choose('B1', 'B3')
  expect(alerts(), 'with B2 and B3').toEqual(['B1 would stay alone', 'B4 would stay alone'])
})

test('nobody can choose too many', async () => {
  start(small, 2)
  await choose('A4', 'A5')
  expect([button('A6').disabled, button('B1').disabled, button('A4').disabled], 'A6, B1 and A4 disabled').toEqual([true, true, false])
  await choose('A4')
  expect([button('B1').disabled, button('A3').disabled], 'B1 and A3 disabled afterwards').toEqual([false, true])
})

test('walls, aisles, and seats that were alone before', async () => {
  start(hall(['A', '.x..._..']))
  await choose('A4')
  expect(alerts()).toEqual(['A3 would stay alone', 'A5 would stay alone'])
  await choose('A5')
  expect(alerts()).toEqual(['A3 would stay alone'])
  await choose('A6')
  expect(alerts()).toEqual(['A3 would stay alone', 'A7 would stay alone'])
  await choose('A3', 'A7')
  expect([alerts(), button('Book').disabled]).toEqual([[], false])
}, { hidden: true })

const find = async (count) => {
  await user.clear(screen.getByLabelText('How many?'))
  await user.type(screen.getByLabelText('How many?'), String(count))
  await user.click(button('Find seats'))
}

test('draws only what changes', async () => {
  start(hall(...Array.from({ length: 20 }, (_, i) => [String.fromCharCode(65 + i), '...............'])))
  expect(drawn >= 300, 'every seat asks for its label').toBe(true)
  await choose('C5')
  drawn = 0
  await choose('C6', 'C7')
  expect(drawn, 'seats drawn for two clicks').toBeAtMost(2)
  expect(chosen(), 'chosen seats').toEqual(['C5', 'C6', 'C7'])
}, { stage: 2 })

test('finds the best seats next to each other', async () => {
  start(hall(['A', '..........', 1], ['B', '..x......x', 5], ['C', '.x.._.x..', 9]))
  await choose('A1')
  await find(2)
  expect(chosen(), 'two seats').toEqual(['C3', 'C4'])
  await find(3)
  expect(chosen(), 'three seats').toEqual(['B4', 'B5', 'B6'])
  await find(6)
  expect([chosen(), alerts()], 'six seats').toEqual([['B4', 'B5', 'B6', 'B7', 'B8', 'B9'], []])
}, { stage: 2 })

test('says if there is no place', async () => {
  start(hall(['A', '..x...', 1], ['B', '..._..', 5]))
  await choose('A1')
  await find(4)
  expect([alerts(), chosen()], 'alerts and chosen seats').toEqual([['No 4 seats next to each other'], []])
  await choose('A1')
  expect(alerts(), 'after choosing a seat').toEqual(['A2 would stay alone'])
}, { stage: 2 })

test('the middle, and the rule about lonely seats', async () => {
  start(hall(['A', '......', 1]))
  await find(3)
  expect(chosen()).toEqual(['A1', 'A2', 'A3'])
  await find(2)
  expect(chosen()).toEqual(['A3', 'A4'])
  await find(5)
  expect([chosen(), alerts()]).toEqual([[], ['No 5 seats next to each other']])
  start(hall(['A', '........', 1], ['B', '.x...x..', 2]))
  await find(1)
  expect(chosen()).toEqual(['B5'])
}, { stage: 2, hidden: true })
