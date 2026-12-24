test('the field reacts at once, and the list follows', async () => {
  mount()
  const field = screen.getByLabelText('Search')
  screen.getByText('1000 dishes')
  fireEvent.change(field, { target: { value: 'biryani' } })
  // Urgent updates are on the screen before the next task. The list is allowed to be late.
  await Promise.resolve()
  expect(field.value, 'the text in the field').toBe('biryani')
  expect(screen.queryByText('1000 dishes') !== null, 'the old list is still there while the new one is prepared').toBe(true)
  await screen.findByText('200 dishes', {}, { timeout: 4000 })
})
