test('only the dish that changed renders', async () => {
  const lines = []
  const original = console.log
  console.log = (...args) => lines.push(args.join(' '))
  try {
    mount()
    const row = screen.getByText('Paneer thali').closest('li')
    for (const quantity of ['1', '2']) {
      lines.length = 0
      await user.click(within(row).getByRole('button', { name: 'Add' }))
      within(row).getByText(quantity)
      expect(lines, 'renders after one click').toEqual(['Paneer thali renders'])
    }
  } finally {
    console.log = original
  }
})
