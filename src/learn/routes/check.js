const address = () => screen.getByLabelText('Address').value
const go = (name) => user.click(screen.getByRole('link', { name }))
const press = (name) => user.click(screen.getByRole('button', { name }))

async function open(path) {
  await user.clear(screen.getByLabelText('Address'))
  await user.type(screen.getByLabelText('Address'), `${path}{Enter}`)
}

test('each page has its own address', async () => {
  mount()
  await go('Menu')
  expect(address(), 'address of the menu').toBe('/menu')
  await go('Rajma chawal')
  expect(address(), 'address of the dish').toBe('/menu/2')
  screen.getByRole('heading', { name: 'Rajma chawal' })
})

test('Reload and Back show the right page', async () => {
  mount()
  await go('Menu')
  await go('Rajma chawal')
  await press('Reload')
  screen.getByRole('heading', { name: 'Rajma chawal' })
  await press('← Back')
  screen.getByRole('link', { name: 'Idli sambar' })
})

test('a link from outside opens the dish, or says that there is nothing', async () => {
  mount()
  await open('/menu/3')
  screen.getByRole('heading', { name: 'Idli sambar' })
  await open('/menu/99')
  screen.getByRole('heading', { name: 'Nothing here' })
  await open('/offers')
  screen.getByRole('heading', { name: 'Nothing here' })
})
