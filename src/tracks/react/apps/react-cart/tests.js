const products = [
  { id: 'm', name: 'Mug', price: 1999, stock: 3 },
  { id: 'l', name: 'Lamp', price: 10, stock: 5 },
]
function start(work = async () => {}) {
  const calls = []
  mount({ 'data.ts': { products }, 'api.ts': { updateQuantity: (...args) => { calls.push(args); return work(...args, calls.length) } } })
  return calls
}
const button = (name) => screen.getByRole('button', { name })
const press = async (...names) => { for (const name of names) await user.click(button(name)) }
const quantity = (name) => screen.queryByLabelText(`Quantity of ${name}`)?.textContent ?? 'none'
const amount = (id) => screen.queryByTestId(id)?.textContent ?? 'none'

test('counts the same everywhere', async () => {
  start()
  screen.getByText('Cart (0)')
  screen.getByText('Your cart is empty')
  await press('Add Mug', 'Add Mug', 'Add Lamp')
  screen.getByText('Cart (3)')
  expect([quantity('Mug'), quantity('Lamp')], 'quantities').toEqual(['2', '1'])
})

test('changes and removes products', async () => {
  start()
  await press('Add Mug')
  expect(button('Decrease Mug').disabled, 'Decrease disabled at one').toBe(true)
  await press('Increase Mug')
  expect(quantity('Mug'), 'quantity').toBe('2')
  await press('Decrease Mug')
  expect(quantity('Mug'), 'quantity').toBe('1')
  await press('Remove Mug')
  screen.getByText('Your cart is empty')
  screen.getByText('Cart (0)')
})

test('stops at the stock', async () => {
  start()
  await press('Add Mug', 'Add Mug', 'Add Mug')
  expect([button('Add Mug').disabled, button('Increase Mug').disabled], 'Add and Increase disabled').toEqual([true, true])
  expect(button('Add Lamp').disabled, 'Add Lamp disabled').toBe(false)
})

test('adds up exactly', async () => {
  start()
  await press('Add Mug', 'Add Mug', 'Add Mug')
  expect([amount('subtotal'), amount('total'), amount('discount')], 'subtotal, total, discount').toEqual(['€59.97', '€59.97', 'none'])
})

test('applies a coupon', async () => {
  start()
  await press('Add Mug')
  await user.type(screen.getByLabelText('Coupon'), 'FREE')
  await press('Apply')
  expect(screen.getByRole('alert').textContent, 'alert').toBe('Unknown coupon')
  await user.clear(screen.getByLabelText('Coupon'))
  await user.type(screen.getByLabelText('Coupon'), ' save10 ')
  await press('Apply')
  expect([amount('discount'), amount('total')], 'discount and total').toEqual(['€2.00', '€17.99'])
  expect(screen.queryByRole('alert'), 'alert').toBe(null)
})

test('the discount follows the cart', async () => {
  start()
  await press('Add Mug')
  await user.type(screen.getByLabelText('Coupon'), 'SAVE10')
  await press('Apply', 'Add Mug', 'Add Lamp')
  expect([amount('subtotal'), amount('discount'), amount('total')]).toEqual(['€40.08', '€4.01', '€36.07'])
  await press('Remove Mug', 'Remove Lamp')
  expect([amount('total'), quantity('Mug')]).toEqual(['none', 'none'])
  await press('Add Mug')
  expect(quantity('Mug')).toBe('1')
}, { hidden: true })

test('saves every change', async () => {
  const calls = start(() => new Promise(() => {}))
  await press('Add Mug', 'Increase Mug', 'Decrease Mug', 'Add Lamp', 'Remove Mug')
  expect(calls, 'updateQuantity calls').toEqual([['m', 1], ['m', 2], ['m', 1], ['l', 1], ['m', 0]])
  expect([quantity('Mug'), quantity('Lamp')], 'quantities').toEqual(['none', '1'])
}, { stage: 2 })

test('returns to the accepted quantity after a failure', async () => {
  let refuse
  start(async (id, n) => { if (id === 'm' && n === 2) await new Promise((_, no) => { refuse = () => no(new Error('no')) }) })
  await press('Add Mug')
  await sleep(50)
  await press('Add Mug')
  expect(quantity('Mug'), 'before the answer').toBe('2')
  await press('Add Lamp')
  refuse?.()
  expect((await screen.findByRole('alert')).textContent, 'alert').toBe('Could not update Mug')
  expect([quantity('Mug'), quantity('Lamp')], 'quantities').toEqual(['1', '1'])
  await press('Increase Lamp')
  expect(screen.queryByRole('alert'), 'alert after the next change').toBe(null)
}, { stage: 2 })

test('a failed removal brings the product back', async () => {
  start(async (_id, n) => { if (n === 0) throw new Error('no') })
  await press('Add Mug', 'Add Mug')
  await sleep(50)
  await press('Remove Mug')
  await screen.findByRole('alert')
  expect(quantity('Mug'), 'quantity').toBe('2')
}, { stage: 2 })

test('older failures do not matter', async () => {
  start(async (_id, n) => { if (n === 1) { await sleep(120); throw new Error('late') } })
  await press('Add Mug', 'Add Mug')
  await sleep(200)
  expect(quantity('Mug')).toBe('2')
  expect(screen.queryByRole('alert')).toBe(null)
}, { stage: 2, hidden: true })

test('two failures in a row return to the last accepted quantity', async () => {
  start(async (_id, _n, call) => { if (call > 1) { await sleep(60); throw new Error('no') } })
  await press('Add Mug')
  await sleep(50)
  await press('Add Mug', 'Add Mug')
  await screen.findByRole('alert')
  expect(quantity('Mug')).toBe('1')
  screen.getByText('Cart (1)')
}, { stage: 2, hidden: true })
