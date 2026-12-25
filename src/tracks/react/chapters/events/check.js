test('three clicks show 3, and the number survives another render', async () => {
  mount()
  const add = screen.getByRole('button', { name: 'Add' })
  for (let i = 0; i < 3; i++) await user.click(add)
  screen.getByText('In cart: 3')
  await user.click(screen.getByRole('button', { name: 'Change language' }))
  screen.getByText(/: 3$/)
})
