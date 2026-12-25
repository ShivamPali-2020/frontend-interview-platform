const address = () => screen.getByLabelText('Address').value
// A router changes the page in a transition, and on a busy computer that takes a moment.
const go = async (name) => user.click(await screen.findByRole('link', { name }))
const press = (name) => user.click(screen.getByRole('button', { name }))

async function open(path) {
  await user.clear(screen.getByLabelText('Address'))
  await user.type(screen.getByLabelText('Address'), `${path}{Enter}`)
}

test('each page has its own address', async () => {
  mount()
  await go('Menu')
  await waitFor(() => expect(address(), 'address of the menu').toBe('/menu'))
  await go('Rajma chawal')
  await waitFor(() => expect(address(), 'address of the dish').toBe('/menu/2'))
  await screen.findByRole('heading', { name: 'Rajma chawal' })
})

test('Reload and Back show the right page', async () => {
  mount()
  await go('Menu')
  await go('Rajma chawal')
  await press('Reload')
  await screen.findByRole('heading', { name: 'Rajma chawal' })
  await press('← Back')
  await screen.findByRole('link', { name: 'Idli sambar' })
})

test('a link from outside opens the dish, or says that there is nothing', async () => {
  mount()
  await open('/menu/3')
  await screen.findByRole('heading', { name: 'Idli sambar' })
  await open('/menu/99')
  await screen.findByRole('heading', { name: 'Nothing here' })
  await open('/offers')
  await screen.findByRole('heading', { name: 'Nothing here' })
})
