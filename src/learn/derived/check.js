const row = (name) => screen.getByRole('heading', { name }).closest('li')

test('an empty cart costs nothing', async () => {
  mount()
  await user.click(within(row('Rajma chawal')).getByRole('button', { name: 'Remove' }))
  screen.getByText('Total: ₹180')
  await user.click(within(row('Paneer thali')).getByRole('button', { name: 'Remove' }))
  screen.getByText('Total: ₹0')
})

test('the details box follows the cart', async () => {
  mount()
  await user.click(within(row('Rajma chawal')).getByRole('button', { name: 'Details' }))
  await user.click(screen.getByRole('button', { name: 'One more Rajma chawal' }))
  within(screen.getByRole('region', { name: 'Details' })).getByText(/2 in the cart/)
})
