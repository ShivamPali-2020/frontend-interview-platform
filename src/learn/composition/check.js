const card = (name) => screen.getByRole('heading', { name }).parentElement

test('the sold-out Diwali box cannot be ordered', () => {
  mount()
  within(card(/Diwali box/)).getByText('Sold out')
  expect(within(card(/Diwali box/)).queryAllByRole('button').length, 'buttons on the Diwali box').toBe(0)
})

test('the Diwali box shows the countdown', () => {
  mount()
  within(card(/Diwali box/)).getByText('4 days left')
})

test('the other cards did not change', () => {
  mount()
  within(card('Rajma chawal')).getByText('Rated 4.6 of 5')
  within(card('Rajma chawal')).getByRole('button', { name: 'Order' })
  within(card('Curd rice')).getByText('Sold out')
})
