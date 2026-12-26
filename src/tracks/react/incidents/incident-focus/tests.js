const field = (name) => screen.getByRole('textbox', { name })
/** Clicks once, and then only uses the keyboard, as people do. */
const write = async (name, text) => {
  await user.click(field(name))
  await user.keyboard(text)
}
const hasFocus = (name) => document.activeElement === field(name)
const HINT = 'Too long for the card'

test('one can write the name of a guest', async () => {
  mount()
  await write('Guest 3', 'Priya')
  expect(field('Guest 3').value, 'the name').toBe('Priya')
  expect(hasFocus('Guest 3'), 'the focus is still in the field').toBe(true)
})

test('one can write the name of a table', async () => {
  mount()
  await write('Table 2', ' from school')
  expect(field('Table 2').value, 'the name').toBe('Friends from school')
  expect(hasFocus('Table 2'), 'the focus is still in the field').toBe(true)
})

test('it stays the same field, and the others keep their names', async () => {
  mount()
  const [guest, table] = [field('Guest 1'), field('Table 1')]
  await write('Guest 1', ' Rao')
  await write('Table 1', '{Backspace}{Backspace}')
  expect(guest === field('Guest 1')).toBe(true)
  expect(table === field('Table 1')).toBe(true)
  expect([1, 2, 3].map((n) => field(`Guest ${n}`).value)).toEqual(['Asha Rao', 'Uncle Vikram', ''])
  expect([1, 2].map((n) => field(`Table ${n}`).value)).toEqual(['Fami', 'Friends'])
}, { hidden: true })

test('two tables may have the same name for a moment', async () => {
  mount()
  await write('Table 1', '{Backspace}'.repeat(6) + 'Friends')
  expect(field('Table 1').value).toBe('Friends')
  await write('Table 2', ' 2')
  expect(field('Table 2').value).toBe('Friends 2')
}, { hidden: true })

test('one can write a long name', async () => {
  mount()
  const name = 'Lakshmi Venkataraman Subramanian'
  await write('Guest 3', name)
  expect(field('Guest 3').value, 'the name').toBe(name)
  expect(screen.getAllByText(HINT).length, 'number of hints').toBe(1)
}, { stage: 2 })

test('the hint comes and goes, and the focus stays', async () => {
  mount()
  await write('Table 2', ' of the family')
  expect(field('Table 2').value).toBe('Friends of the family')
  expect(hasFocus('Table 2')).toBe(true)
  screen.getByText(HINT)
  await user.keyboard('{Backspace}{Backspace}')
  expect(screen.queryByText(HINT)).toBe(null)
  expect(hasFocus('Table 2')).toBe(true)
  await user.keyboard('ly and more')
  expect(field('Table 2').value).toBe('Friends of the family and more')
}, { stage: 2, hidden: true })
