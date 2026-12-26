const BIKES = [['Anna', 54, 7000], ['Bruno', 48, 9000], ['Clara', 54, 3000], ['Dario', 40, 5000]]
let asked
async function start() {
  asked = 0
  mount({ 'bikes.js': { DELIVERY: 500, load: async () => (asked++, BIKES.map(([name, size, price], id) => ({ id, name, size, price, since: 'today' }))) } })
  await waitFor(() => screen.getByText('Anna'))
}
const choose = async (name) => {
  await user.selectOptions(screen.getByRole('combobox', { name: 'Order' }), name)
  await sleep(40)
}
const tick = async () => {
  await user.click(screen.getByRole('checkbox', { name: 'With delivery' }))
  await sleep(40)
}
const names = () => screen.getAllByRole('listitem').map((item) => /Anna|Bruno|Clara|Dario/.exec(item.textContent)[0])
const prices = () => screen.getAllByRole('listitem').map((item) => Number(/₹\s?([\d,]+)/.exec(item.textContent)[1].replaceAll(',', '')))

test('sorts by price and by size', async () => {
  await start()
  await choose('Cheapest first')
  expect(names(), 'bikes by price').toEqual(['Clara', 'Dario', 'Anna', 'Bruno'])
  await start()
  await choose('Smallest first')
  expect(names(), 'bikes by size').toEqual(['Dario', 'Bruno', 'Anna', 'Clara'])
})

test('Newest first is the order of the server, also after sorting', async () => {
  await start()
  await choose('Cheapest first')
  await choose('Newest first')
  expect(names(), 'bikes').toEqual(['Anna', 'Bruno', 'Clara', 'Dario'])
})

test('every way through the orders', async () => {
  await start()
  await choose('Cheapest first')
  await choose('Smallest first')
  expect(names()).toEqual(['Dario', 'Bruno', 'Anna', 'Clara'])
  await choose('Newest first')
  expect(names()).toEqual(['Anna', 'Bruno', 'Clara', 'Dario'])
  expect(asked).toBe(1)
}, { hidden: true })

test('delivery is added once', async () => {
  await start()
  await tick()
  expect(prices(), 'prices with delivery').toEqual([7500, 9500, 3500, 5500])
  await tick()
  expect(prices(), 'prices without delivery').toEqual([7000, 9000, 3000, 5000])
  await tick()
  expect(prices(), 'prices with delivery again').toEqual([7500, 9500, 3500, 5500])
}, { stage: 2 })

test('delivery and another order', async () => {
  await start()
  await tick()
  await choose('Cheapest first')
  expect(prices()).toEqual([3500, 5500, 7500, 9500])
  await choose('Newest first')
  expect(prices()).toEqual([7500, 9500, 3500, 5500])
  await tick()
  expect(prices()).toEqual([7000, 9000, 3000, 5000])
}, { stage: 2, hidden: true })
