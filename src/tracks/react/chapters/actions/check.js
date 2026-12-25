function start(respond) {
  const sent = []
  mount({ 'api.ts': { placeOrder: async (address) => (sent.push(address), await sleep(150), respond?.()) } })
  return sent
}
const address = () => screen.getByLabelText('Address')

test('pressing three times places one order', async () => {
  const sent = start()
  await user.type(address(), 'Lane 7')
  const button = screen.getByRole('button')
  for (let i = 0; i < 3; i++) await user.click(button)
  await screen.findByText('Orders: 1')
  await sleep(300)
  expect(sent, 'orders sent').toEqual(['Lane 7'])
})

test('a refusal is explained, and the address stays', async () => {
  start(() => { throw new Error('closed') })
  await user.type(address(), 'Lane 7')
  await user.click(screen.getByRole('button'))
  await screen.findByRole('alert')
  screen.getByText('Orders: 0')
  await waitFor(() => expect(address().value, 'the address').toBe('Lane 7'))
})
