test('both pickers are listboxes with options', () => {
  mount()
  const lists = screen.queryAllByRole('listbox')
  expect(lists.length, 'number of listboxes').toBe(2)
  for (const list of lists) expect(within(list).queryAllByRole('option').length, 'options').toBe(3)
})

test('the kitchen tiles work with the keyboard', async () => {
  mount()
  const kitchen = screen.getAllByRole('listbox')[1]
  kitchen.focus()
  await user.keyboard('{ArrowDown}{Enter}')
  screen.getByText('Kitchen screen: Mumbai')
  await user.keyboard('{ArrowUp}{ArrowUp}{Enter}')
  screen.getByText('Kitchen screen: Lucknow')
})

test('the customer picker still works', async () => {
  mount()
  screen.getAllByRole('listbox')[0].focus()
  await user.keyboard('{ArrowDown}{Enter}')
  screen.getByText('Customer app: Mumbai')
  screen.getByText('Kitchen screen: Pune')
})
