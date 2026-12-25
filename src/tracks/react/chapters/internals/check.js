const order = () => user.click(screen.getAllByRole('button').at(-1))
const text = () => screen.getByRole('heading').nextElementSibling.textContent.replace(/\s+/g, ' ').trim()

test('on a translated page, ordering works', async () => {
  mount()
  await user.click(screen.getByRole('button', { name: 'Translate to Marathi' }))
  await order()
  expect(!!screen.queryByRole('heading'), 'the page is still there').toBe(true)
  await order()
  expect(text().includes('2'), 'the number on the page is right').toBe(true)
})

test('without a translation, nothing looks different', async () => {
  mount()
  expect(text(), 'the text at the start').toBe('You have ordered 0 lunches. One more')
  await order()
  expect(text(), 'the text after one order').toBe('Thank you! You have ordered 1 lunches. One more')
})
