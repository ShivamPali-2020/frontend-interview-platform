const pick = (area) => user.click(screen.getByRole('button', { name: area }))

test('a slow old answer does not replace the new one', async () => {
  const wait = { Aundh: 0, Kothrud: 250, Baner: 20 }
  mount({ 'api.ts': { fetchMenu: async (area) => (await sleep(wait[area]), [`${area} dish`]) } })
  await screen.findByText('Aundh dish')
  await pick('Kothrud')
  await pick('Baner')
  await sleep(400)
  screen.getByText('Baner dish')
  expect(screen.queryByText('Kothrud dish'), 'a dish from Kothrud').toBe(null)
})

test('old dishes are gone while the next area loads', async () => {
  mount({ 'api.ts': { fetchMenu: async (area) => (await sleep(area === 'Aundh' ? 0 : 200), [`${area} dish`]) } })
  await screen.findByText('Aundh dish')
  await pick('Baner')
  screen.getByText(/Loading/)
  expect(screen.queryByText('Aundh dish'), 'the old dish').toBe(null)
})

test('a failure is shown', async () => {
  mount({ 'api.ts': { fetchMenu: async () => { throw new Error('500') } } })
  await screen.findByRole('alert')
})
