test('the paneer thali costs ₹170, however often the menu refreshes', async () => {
  mount()
  const price = () => screen.getByText('Paneer thali').closest('li').textContent.replace('Paneer thali', '').trim()
  expect(price(), 'the price at first').toBe('₹170')
  const refresh = screen.getByRole('button', { name: 'Refresh the menu' })
  await user.click(refresh)
  await user.click(refresh)
  expect(price(), 'the price after two refreshes').toBe('₹170')
})
