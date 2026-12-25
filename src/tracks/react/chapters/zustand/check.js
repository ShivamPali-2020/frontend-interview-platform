/** Runs a step and returns what was rendered meanwhile, as written to the console. */
async function rendersDuring(step) {
  const lines = []
  const original = console.log
  console.log = (...args) => lines.push(args.join(' '))
  try {
    await step()
  } finally {
    console.log = original
  }
  return lines
}
const add = (index) => user.click(screen.getAllByRole('button', { name: 'Add' })[index])

test('writing a note renders only the note', async () => {
  mount()
  const lines = await rendersDuring(() => user.type(screen.getByLabelText('Note for the cook'), 'mild'))
  expect(lines.filter((line) => line.startsWith('Note')).length, 'renders of the note').toBe(4)
  expect(lines.filter((line) => !line.startsWith('Note')), 'other renders').toEqual([])
})

test('adding a dish does not render the other rows', async () => {
  mount()
  const lines = await rendersDuring(() => add(0))
  screen.getByText('Cart: 1')
  screen.getByText('1 ×')
  expect(lines.filter((line) => line.startsWith('DishRow')), 'rows that rendered').toEqual(['DishRow renders: Paneer thali'])
})

test('a second portion does not render the summary', async () => {
  mount()
  await add(2)
  screen.getByText('Your lunch: Idli sambar')
  const lines = await rendersDuring(() => add(2))
  expect(lines.filter((line) => line.startsWith('Summary')).length, 'renders of the summary').toBe(0)
  await add(0)
  screen.getByText('Your lunch: Idli sambar, Paneer thali')
})
