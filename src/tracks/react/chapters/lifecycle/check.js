const note = () => screen.getByLabelText('Note for the rider')
const press = (name) => user.click(screen.getByRole('button', { name }))

test('the note survives the way to the payment and back', async () => {
  mount()
  await user.type(note(), 'Ring once')
  await press('Next')
  await press('Back')
  expect(note().value, 'the note').toBe('Ring once')
})

test('only one step is on the page', async () => {
  mount()
  await press('Next')
  expect(screen.queryByLabelText('Note for the rider'), 'the delivery step during the payment').toBe(null)
  await press('Back')
  expect(screen.queryByText(/cash to the rider/), 'the payment step during the delivery').toBe(null)
})
