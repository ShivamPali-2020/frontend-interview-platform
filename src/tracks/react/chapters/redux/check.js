const press = (name) => user.click(screen.getByRole('button', { name }))
const add = (index) => user.click(screen.getAllByRole('button', { name: 'Add' })[index])
const bill = (text) => screen.getByRole('heading', { name: `Bill: ${text}` })

test('the coupon takes 20% off', async () => {
  mount()
  await add(0)
  bill('₹190')
  await press('Use the 20% coupon')
  bill('₹152')
})

test('a dish that you remove disappears at once', async () => {
  mount()
  await add(0)
  await add(1)
  bill('₹310')
  await press('Remove the last dish')
  bill('₹190')
  screen.getByText('Paneer thali')
})

test('the cart is a slice', () => {
  const code = Object.values(files).join('\n')
  expect(code.includes('createSlice('), 'createSlice is used').toBe(true)
  expect(code.includes('configureStore('), 'configureStore is used').toBe(true)
  expect(/switch\s*\(/.test(code), 'a switch by hand').toBe(false)
})
