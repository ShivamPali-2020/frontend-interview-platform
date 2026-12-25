const start = () => {
  const after = (ms, value) => {
    const promise = sleep(ms).then(() => value)
    return () => promise
  }
  mount({ 'api.ts': { getDishes: after(50, ['Dal']), getOffers: after(400, ['Free soup']), getReviews: after(1800, ['Nice']) } })
}

test('dishes wait for the offers', async () => {
  start()
  await sleep(200)
  expect(screen.queryByText('Dal'), 'a dish before the offers').toBe(null)
  await screen.findByText('Free soup')
  screen.getByText('Dal')
})

test('reviews do not hold back the menu', async () => {
  start()
  await screen.findByText('Dal')
  expect(screen.queryByText(/Nice/), 'a review that early').toBe(null)
  await screen.findByText(/Nice/, {}, { timeout: 4000 })
})
