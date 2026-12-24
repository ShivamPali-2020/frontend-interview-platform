const isBefore = (a, b) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)

test('the order button stands between the tabs and the panel', () => {
  mount()
  const order = screen.getByRole('button', { name: 'Order' })
  expect(isBefore(screen.getByRole('tablist'), order), 'the button after the row of tabs').toBe(true)
  expect(isBefore(order, screen.getByRole('tabpanel')), 'the button before the panel').toBe(true)
})

test('the tabs still work', async () => {
  mount()
  const reviews = screen.getByRole('tab', { name: /Reviews/ })
  await user.click(reviews)
  expect(reviews.getAttribute('aria-selected'), 'aria-selected on the reviews tab').toBe('true')
  within(screen.getByRole('tabpanel')).getByText('"Like at home."')
})
