test('React reuses the server HTML, and the page works', async () => {
  mount()
  screen.getByText('Cart: 0')
  await sleep(1800)
  expect(screen.getByRole('status').textContent.split('.')[0], 'the status line').toBe('Hydrated')
  await user.click(screen.getByRole('button', { name: 'Add' }))
  screen.getByText('Cart: 1')
})
