const stepper = (label) => within(screen.getByRole('group', { name: label }))

test('the page can set the quantity', async () => {
  mount()
  await user.click(stepper('Paneer thali').getByRole('button', { name: 'More' }))
  stepper('Paneer thali').getByText('2')
  await user.click(screen.getByRole('button', { name: 'Make it 10' }))
  stepper('Paneer thali').getByText('10')
  await user.click(stepper('Paneer thali').getByRole('button', { name: 'More' }))
  screen.getByText('The page will order 11 thalis.')
  stepper('Paneer thali').getByText('11')
})

test('a stepper without a value still works alone', async () => {
  mount()
  await user.click(stepper('Buttermilk').getByRole('button', { name: 'More' }))
  stepper('Buttermilk').getByText('3')
})
