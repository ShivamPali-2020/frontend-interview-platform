test('typing a note does not render the menu', async () => {
  const lines = []
  const original = console.log
  console.log = (...args) => lines.push(args.join(' '))
  try {
    mount()
    lines.length = 0
    await user.type(screen.getByLabelText('Note for the rider'), 'bell')
  } finally {
    console.log = original
  }
  screen.getByText('4 of 80 letters')
  expect(lines.filter((line) => line.startsWith('Menu')).length, 'renders of the menu').toBe(0)
})
