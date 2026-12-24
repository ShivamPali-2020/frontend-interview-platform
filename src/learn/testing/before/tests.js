// You can use: mount(), screen, within, user, expect(…).toBe(…)

test('the cart counts dishes', async () => {
  mount()
  await user.click(document.querySelectorAll('li button')[0])
  expect(document.querySelector('.cart-count')?.textContent, '.cart-count').toBe('Cart: 1')
})

test('the total is shown', async () => {
  mount()
  await user.click(document.querySelectorAll('li button')[0])
  expect(document.querySelector('.total') !== null, 'there is a total').toBe(true)
})
