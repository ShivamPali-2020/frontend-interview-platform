const row = (name) => screen.getByText(name).closest('li')

test('plus changes the quantity at once', async () => {
  mount()
  await user.click(screen.getByRole('button', { name: 'One more Rajma chawal' }))
  await user.click(screen.getByRole('button', { name: 'One more Rajma chawal' }))
  within(row('Rajma chawal')).getByText('3')
  within(row('Paneer thali')).getByText('1')
})

test('"Send to office" changes one address', async () => {
  mount()
  await user.click(within(row('Paneer thali')).getByRole('button', { name: 'Send to office' }))
  within(row('Paneer thali')).getByText('Office, Pune')
  within(row('Rajma chawal')).getByText('Home, Pune')
})
