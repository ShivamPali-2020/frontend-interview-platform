const address = () => screen.getByLabelText('Address').value

/** Starts the app with a server that notes each question. */
function start() {
  const asked = []
  mount({
    'api.ts': {
      fetchCity: async () => (asked.push('city'), await sleep(40), { name: 'Pune', deadline: '10:30' }),
      fetchDishes: async () => (asked.push('dishes'), await sleep(40), [
        { id: 1, name: 'Paneer thali', veg: true },
        { id: 2, name: 'Butter chicken', veg: false },
      ]),
    },
  })
  return asked
}

test('the city and the dishes are loaded at the same time', async () => {
  const asked = start()
  await sleep(15)
  expect(asked.length, 'requests before the first answer').toBe(2)
  await screen.findByText('Butter chicken')
  screen.getByRole('heading', { name: 'Dabba Pune' })
})

test('the filter is in the address and survives a reload', async () => {
  start()
  await user.click(await screen.findByRole('checkbox'))
  await waitFor(() => expect(address(), 'address').toBe('/pune?diet=veg'))
  await waitFor(() => expect(screen.queryByText('Butter chicken'), 'a dish with meat').toBe(null))
  await user.click(screen.getByRole('button', { name: 'Reload' }))
  await screen.findByText('Paneer thali')
  expect(screen.queryByText('Butter chicken'), 'a dish with meat after the reload').toBe(null)
  expect(screen.getByRole('checkbox').checked, 'the checkbox after the reload').toBe(true)
})
