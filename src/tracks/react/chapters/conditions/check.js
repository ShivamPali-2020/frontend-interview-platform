const card = (name) => screen.getByText(name).closest('li')

test('a sold-out dish says so and cannot be ordered', () => {
  mount()
  within(card('Veg biryani')).getByText(/sold out/i)
  expect(within(card('Veg biryani')).queryAllByRole('button').length, 'order buttons on the biryani').toBe(0)
  expect(/0/.test(card('Veg biryani').textContent), 'a stray zero').toBe(false)
})

test('the other dishes can still be ordered', () => {
  mount()
  within(card('Paneer thali')).getByText('3 left')
  within(card('Paneer thali')).getByRole('button', { name: 'Order' })
})
