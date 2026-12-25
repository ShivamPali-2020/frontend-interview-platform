/** Starts the app with a kitchen that counts its connections. */
function start() {
  const kitchen = { open: 0 }
  mount({ 'portions.ts': { listen(onChange) { kitchen.open++; onChange(7); return () => { kitchen.open-- } } } })
  return kitchen
}
const go = (name) => user.click(screen.getByRole('button', { name }))
/** Hidden things do not count. */
const seen = (role, name) => screen.queryAllByRole(role, name ? { name } : undefined).length > 0

test('a look at the menu does not cost the order', async () => {
  start()
  for (const name of ['Asha', 'Ravi']) {
    await user.type(screen.getByLabelText('Name'), name)
    await user.click(screen.getByRole('button', { name: 'Add' }))
  }
  await user.type(screen.getByLabelText('Note for the kitchen'), 'Ring twice')
  await go('Menu')
  expect(seen('textbox', 'Name'), 'the form is visible next to the menu').toBe(false)
  expect(seen('listitem'), 'the menu is visible').toBe(true)
  await go('Your order')
  expect(screen.getByRole('status').textContent, 'the order after coming back').toBe('2 people: Asha, Ravi')
  expect(screen.getByLabelText('Note for the kitchen').value, 'the note after coming back').toBe('Ring twice')
})

test('the menu remembers its filter, too', async () => {
  start()
  await go('Menu')
  await user.click(screen.getByRole('checkbox', { name: 'Without egg' }))
  await go('Your order')
  await go('Menu')
  expect(screen.getByRole('checkbox', { name: 'Without egg' }).checked, '"Without egg" after coming back').toBe(true)
})

test('nobody listens to the kitchen while the menu is not visible', async () => {
  const kitchen = start()
  await sleep(50)
  expect(kitchen.open, 'open connections at the start').toBe(0)
  await go('Menu')
  await waitFor(() => screen.getByText('7 left'))
  expect(kitchen.open, 'open connections while the menu is visible').toBe(1)
  await go('Your order')
  await sleep(50)
  expect(kitchen.open, 'open connections after leaving the menu').toBe(0)
})
