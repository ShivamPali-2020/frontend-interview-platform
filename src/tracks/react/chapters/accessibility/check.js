const button = (name) => screen.getByRole('button', { name })
/** Presses Tab until the element has the focus. */
async function reach(element) {
  for (let i = 0; i < 12; i++) {
    await user.tab()
    if (document.activeElement === element) return
  }
  throw new Error(`Tab never reaches "${element.getAttribute('aria-label') ?? element.textContent}"`)
}

test('a lunch can be ordered with the keyboard, and the result is announced', async () => {
  mount()
  const status = screen.getByRole('status')
  await reach(button('Order Paneer thali'))
  await user.keyboard('{Enter}')
  expect(status.textContent, 'the status message').toBe('Paneer thali ordered')
})

test('favourites work with the space bar and report their state', async () => {
  mount()
  const favourite = button('Favourite Paneer thali')
  expect(favourite.getAttribute('aria-pressed'), 'aria-pressed at first').toBe('false')
  await reach(favourite)
  await user.keyboard(' ')
  expect(favourite.getAttribute('aria-pressed'), 'aria-pressed after the space bar').toBe('true')
})
