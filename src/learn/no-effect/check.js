test('the message appears only after a click', async () => {
  mount()
  await sleep(30)
  expect(screen.getByRole('status').textContent, 'the message at the start').toBe('')
  await user.click(screen.getAllByRole('button', { name: 'Add' })[0])
  screen.getByText('Rajma chawal added to your cart!')
})

test('one letter causes one render', async () => {
  const lines = []
  const original = console.log
  console.log = (...args) => lines.push(args.join(' '))
  try {
    mount()
    await sleep(30)
    lines.length = 0
    await user.type(screen.getByLabelText('Search'), 'c')
    await sleep(30)
  } finally {
    console.log = original
  }
  expect(lines.length, 'renders for one letter').toBeAtMost(1)
  expect(screen.queryByText('Paneer thali') === null, 'the list is filtered').toBe(true)
})
