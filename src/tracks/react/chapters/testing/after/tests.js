// You can use: mount(), screen, within, user, expect(…).toBe(…)

const add = (dish) => user.click(screen.getByRole('button', { name: `Add ${dish}` }))

test('the cart counts dishes', async () => {
  mount()
  await add('Rajma chawal')
  screen.getByText('Cart: 1')
})

test('two dishes cost the sum of their prices', async () => {
  mount()
  await add('Rajma chawal')
  await add('Paneer thali')
  screen.getByText('Total: ₹300')
})
