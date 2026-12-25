const press = (name) => user.click(screen.getByRole('button', { name }))
const seconds = () => parseInt(screen.getByRole('heading', { name: /\d+ s/ }).textContent)

test('"Stop" stops the timer', async () => {
  mount()
  await press('Start')
  await sleep(1100)
  expect(seconds(), 'seconds after one second').toBe(1)
  await press('Stop')
  await sleep(1200)
  expect(seconds(), 'seconds after stopping').toBe(1)
})

test('pressing "Start" twice does not double the speed', async () => {
  mount()
  await press('Start')
  await press('Start')
  await sleep(1150)
  expect(seconds(), 'seconds after one second').toBe(1)
})

test('the note field is ready to type', async () => {
  mount()
  await press('Add a note')
  await waitFor(() => expect(document.activeElement === screen.getByLabelText('Note'), 'focus on the note').toBe(true))
})
