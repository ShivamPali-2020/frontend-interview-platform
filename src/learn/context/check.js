test('the order buttons speak Hindi too', async () => {
  mount()
  await user.click(screen.getByRole('button', { name: 'हिन्दी' }))
  screen.getByRole('heading', { name: 'आज का खाना' })
  expect(screen.queryAllByRole('button', { name: 'ऑर्डर करें' }).length, 'order buttons in Hindi').toBe(2)
})
