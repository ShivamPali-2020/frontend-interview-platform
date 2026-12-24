function start() {
  let stock = 12
  let requests = 0
  mount({
    'api.ts': {
      fetchStock: async () => (requests++, await sleep(20), stock),
      placeOrder: async () => (await sleep(10), void stock--),
    },
  })
  return () => requests
}

test('the start sends one request', async () => {
  const requests = start()
  await screen.findByText('Menu: 12 left')
  await screen.findByText('Header: 12 left')
  expect(requests(), 'requests').toBe(1)
})

test('after an order, both numbers agree', async () => {
  start()
  await screen.findByText('Menu: 12 left')
  await user.click(screen.getByRole('button', { name: 'Order' }))
  await screen.findByText('Menu: 11 left')
  await screen.findByText('Header: 11 left')
})
