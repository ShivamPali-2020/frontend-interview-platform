test('the badge counts what you add', async () => {
  mount()
  const add = screen.getAllByRole('button', { name: 'Add' })
  await user.click(add[0])
  await user.click(add[2])
  screen.getByText('Cart: 2')
})
