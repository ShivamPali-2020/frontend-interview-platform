const press = (name) => user.click(screen.getByRole('button', { name }))

test('clearing the cart also removes the coupon', async () => {
  mount()
  await press('Add rajma chawal')
  await press('Apply coupon (₹50)')
  screen.getByText('Total: ₹70')
  await press('Clear')
  screen.getByText('Total: ₹0')
  await press('Add rajma chawal')
  screen.getByText('Total: ₹120')
})

test('a coupon on an empty cart does nothing', async () => {
  mount()
  await press('Apply coupon (₹50)')
  screen.getByText('Total: ₹0')
})
