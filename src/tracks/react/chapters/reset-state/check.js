const message = () => screen.getByRole('textbox', { name: 'Message' })
const voucher = () => screen.getByRole('checkbox', { name: 'Voucher of ₹50' })
const choose = (name) => user.click(screen.getByRole('button', { name }))

test('another customer gets an empty form', async () => {
  mount()
  await user.type(message(), 'Sorry')
  await user.click(voucher())
  await choose('Farhan')
  expect(message().value, 'the message to Farhan').toBe('')
  expect(voucher().checked, 'the voucher for Farhan').toBe(false)
})

test('the line about the last message belongs to its customer', async () => {
  mount()
  await user.type(message(), 'Sorry')
  await user.click(screen.getByRole('button', { name: 'Send' }))
  await screen.findByText(/Sent to Asha/)
  await choose('Ravi')
  expect(screen.queryByText(/Sent to Asha/), 'the line for Asha').toBe(null)
})

test('nothing gets lost while you write to one customer', async () => {
  mount()
  await user.click(voucher())
  await user.type(message(), 'Sorry')
  await choose('Asha')
  expect(message().value, 'the message').toBe('Sorry')
  expect(voucher().checked, 'the voucher').toBe(true)
})
