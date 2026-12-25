test('the menu and the cart survive a broken review', async () => {
  mount()
  await user.click(screen.getByRole('button', { name: 'Add' }))
  await user.click(screen.getByRole('button', { name: 'Show reviews' }))
  screen.getByRole('alert')
  screen.getByText('Cart: 1')
  await user.click(screen.getByRole('button', { name: 'Add' }))
  screen.getByText('Cart: 2')
})
