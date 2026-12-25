test('typing in the search does not render the cart', async () => {
  const lines = []
  const original = console.log
  console.log = (...args) => lines.push(args.join(' '))
  try {
    mount()
    lines.length = 0
    await user.type(screen.getByLabelText('Search'), 'dal')
  } finally {
    console.log = original
  }
  expect(screen.queryByText('Paneer thali'), 'a dish that does not match').toBe(null)
  expect(lines.filter((line) => line.startsWith('Cart')).length, 'renders of the cart').toBe(0)
})

test('the cart still works', async () => {
  mount()
  await user.click(screen.getAllByRole('button', { name: 'Add' })[0])
  screen.getByText('Cart: 1')
})
