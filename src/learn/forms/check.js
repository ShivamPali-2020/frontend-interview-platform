const errors = () => screen.queryAllByText(/^Enter a /).length
const phone = () => screen.getByLabelText('Phone')

test('stays calm until the person leaves a field', async () => {
  mount()
  expect(errors(), 'errors at the start').toBe(0)
  await user.type(phone(), '98')
  expect(errors(), 'errors while typing').toBe(0)
  await user.tab()
  expect(errors(), 'errors after leaving the phone field').toBe(1)
})

test('a failed submit shows every error and focuses the first field', async () => {
  mount()
  await user.click(screen.getByRole('button', { name: 'Place order' }))
  expect(errors(), 'errors after submit').toBe(2)
  expect(document.activeElement === phone(), 'focus on the phone field').toBe(true)
})

test('each error is connected to its input', async () => {
  mount()
  await user.click(screen.getByRole('button', { name: 'Place order' }))
  const id = phone().getAttribute('aria-describedby')
  expect(document.getElementById(id)?.textContent, 'the description of the phone field').toBe('Enter a phone number with 10 digits')
})

test('a correct form can be sent with Enter', async () => {
  mount()
  await user.type(phone(), '9876543210')
  await user.type(screen.getByLabelText('Pincode'), '411001{Enter}')
  screen.getByText('Order placed')
})
