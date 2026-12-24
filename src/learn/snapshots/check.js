const press = (name) => user.click(screen.getByRole('button', { name }))

test('a party pack adds five lunches', async () => {
  mount()
  await press('Party pack (5)')
  screen.getByText('Cart: 5')
})

test('the message tells the truth', async () => {
  mount()
  await press('Party pack (5)')
  await press('Party pack (5)')
  screen.getByText('You have 10 lunches')
})

test('the slow button adds to the current number', async () => {
  mount()
  await press('Add in 2 seconds')
  await press('Add one')
  await press('Add one')
  await sleep(2100)
  screen.getByText('Cart: 3')
})
