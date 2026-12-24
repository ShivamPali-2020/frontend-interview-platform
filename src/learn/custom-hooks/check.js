test('menu and riders both belong to the chosen area', async () => {
  const wait = { Aundh: 0, Kothrud: 250, Baner: 20 }
  const load = (what) => async (area) => (await sleep(wait[area]), [`${what} ${area}`])
  mount({ 'api.ts': { fetchMenu: load('dish'), fetchRiders: load('rider') } })
  await screen.findByText('rider Aundh')
  await user.click(screen.getByRole('button', { name: 'Kothrud' }))
  await user.click(screen.getByRole('button', { name: 'Baner' }))
  await sleep(400)
  screen.getByText('dish Baner')
  screen.getByText('rider Baner')
  expect(screen.queryByText('rider Kothrud'), 'a rider from Kothrud').toBe(null)
})
