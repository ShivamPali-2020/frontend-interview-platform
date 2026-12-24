test('the report loads only when somebody opens it', async () => {
  const lines = []
  const original = console.log
  console.log = (...args) => lines.push(args.join(' '))
  try {
    mount()
    await sleep(50)
    expect(lines.length, 'report code loaded at the start').toBe(0)
    await user.click(screen.getByRole('button', { name: 'Open the report' }))
    await screen.findByText(/Loading/)
    await screen.findByText('Revenue this week', {}, { timeout: 3000 })
    expect(lines.length, 'report code loaded after opening').toBe(1)
  } finally {
    console.log = original
  }
})
