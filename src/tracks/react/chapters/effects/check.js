test('only the chosen city stays connected', async () => {
  const open = []
  const connect = (city, onStatus) => {
    open.push(city)
    onStatus(`${city}: 5 orders waiting`)
    return () => void open.splice(open.indexOf(city), 1)
  }
  mount({ 'kitchen.ts': { connect } })
  await screen.findByText('Pune: 5 orders waiting')
  await user.click(screen.getByRole('button', { name: 'Mumbai' }))
  await screen.findByText('Mumbai: 5 orders waiting')
  expect(open, 'open lines').toEqual(['Mumbai'])
  await user.click(screen.getByRole('button', { name: 'Pune' }))
  await screen.findByText('Pune: 5 orders waiting')
  expect(open, 'open lines').toEqual(['Pune'])
})
