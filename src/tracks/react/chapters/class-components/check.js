const press = (name) => user.click(screen.getByRole('button', { name }))

function start() {
  const open = []
  function watch(city, onLeft) {
    open.push(city)
    onLeft({ Pune: 600, Mumbai: 3300 }[city])
    return () => open.splice(open.indexOf(city), 1)
  }
  mount({ 'kitchens.ts': { watch } })
  return open
}

test('another city shows its own time', async () => {
  start()
  await screen.findByText('10 minutes left')
  await press('Mumbai')
  await waitFor(() => expect(screen.getByRole('timer').textContent, 'the time for Mumbai').toBe('55 minutes left'))
  await press('Pune')
  await waitFor(() => expect(screen.getByRole('timer').textContent, 'the time for Pune').toBe('10 minutes left'))
})

test('only the chosen city is connected, and nobody when the countdown is hidden', async () => {
  const open = start()
  await press('Mumbai')
  expect(open, 'open connections').toEqual(['Mumbai'])
  await press('Hide the countdown')
  expect(open, 'open connections').toEqual([])
})
