const start = (cells = {}, more = {}) => mount({ 'data.ts': { COLUMNS: ['A', 'B', 'C'], ROWS: 6, start: cells }, ...more })
const cell = (name) => screen.getByRole('gridcell', { name })
const shown = (...names) => names.map((name) => cell(name).textContent)
const edit = async (name, text) => {
  await user.dblClick(cell(name))
  const field = await screen.findByRole('textbox', { name: `Edit ${name}` })
  await user.clear(field)
  await user.type(field, `${text}{Enter}`)
}

test('shows results instead of formulas', async () => {
  start({ A1: 'Bus', A2: '7', A3: '2', B1: '=A2*A3+1', B2: '=B1*2', B3: '=A2/A3', B4: '=A2/3' })
  expect(shown('A1', 'A2', 'B1', 'B2', 'B3', 'B4'), 'A1, A2, B1, B2, B3, B4').toEqual(['Bus', '7', '15', '30', '3.5', '2.33'])
  await user.dblClick(cell('B1'))
  expect(screen.getByRole('textbox', { name: 'Edit B1' }).value, 'text in the field').toBe('=A2*A3+1')
})

test('a change reaches everything that depends on it', async () => {
  start({ A1: '1', A2: '=A1+1', A3: '=A2+1', B1: '=A3*10', C1: 'x' })
  await edit('A1', '5')
  expect(shown('A1', 'A2', 'A3', 'B1', 'C1'), 'A1, A2, A3, B1, C1').toEqual(['5', '6', '7', '70', 'x'])
  await edit('A2', '100')
  expect(shown('A2', 'A3', 'B1'), 'A2, A3, B1').toEqual(['100', '101', '1010'])
})

test('Escape forgets, and leaving the field saves', async () => {
  start({ A1: '1', B1: '=A1' })
  await user.dblClick(cell('A1'))
  await user.type(screen.getByRole('textbox', { name: 'Edit A1' }), '23{Escape}')
  expect([shown('A1', 'B1'), screen.queryByRole('textbox')], 'after Escape').toEqual([['1', '1'], null])
  await user.dblClick(cell('A1'))
  await user.type(screen.getByRole('textbox', { name: 'Edit A1' }), '23')
  await user.click(cell('C3'))
  expect(shown('A1', 'B1'), 'after leaving the field').toEqual(['123', '123'])
})

test('mistakes stay where they belong', async () => {
  start({ A1: 'Bus', A2: '=A1+1', A3: '=1/B6', A4: '=A3+1', A5: '=2+', B1: '=2+3' })
  expect(shown('A2', 'A3', 'A4', 'A5', 'B1'), 'A2, A3, A4, A5, B1').toEqual(['#VALUE!', '#DIV/0!', '#DIV/0!', '#ERROR!', '5'])
  await edit('B6', '4')
  expect(shown('A3', 'A4'), 'A3 and A4 afterwards').toEqual(['0.25', '1.25'])
})

test('finds circles', async () => {
  start({ A1: '=B1+1', B1: '=C1', C1: '=A1', A2: '=A1', A3: '=A3', B3: '=SUM(A4:A6)', A4: '3' })
  expect(shown('A1', 'B1', 'C1', 'A2', 'A3', 'B3'), 'A1, B1, C1, A2, A3, B3').toEqual(['#CYCLE!', '#CYCLE!', '#CYCLE!', '#CYCLE!', '#CYCLE!', '3'])
  await edit('C1', '1')
  expect(shown('A1', 'B1', 'C1', 'A2', 'A3'), 'after the circle is open').toEqual(['2', '1', '1', '2', '#CYCLE!'])
})

test('calculates every formula once, and with exact numbers', async () => {
  let calls = 0
  const calculate = (formula, valueOf) => { calls++; return formula.slice(1).split('+').reduce((sum, part) => sum + (/^\d/.test(part) ? Number(part) : valueOf(part)), 0) }
  start({ A1: '1', A2: '=A1+A1', A3: '=A2+A2', A4: '=A3+A3', A5: '=A4+A4', A6: '=A5+A5', B1: '=A6+A6', B2: '=B1+B1', C1: '=0.004', C2: '=C1+C1+C1' }, { 'formula.ts': { calculate } })
  expect(shown('B2', 'C1', 'C2')).toEqual(['128', '0', '0.01'])
  calls = 0
  await user.dblClick(cell('A1'))
  const field = screen.getByRole('textbox', { name: 'Edit A1' })
  fireEvent.change(field, { target: { value: '2' } })
  calls = 0
  fireEvent.keyDown(field, { key: 'Enter' })
  await waitFor(() => expect(shown('B2')).toEqual(['256']))
  expect(calls).toBeAtMost(9)
}, { hidden: true })

const chosen = () => screen.getAllByRole('gridcell', { selected: true }).map((c) => [c.getAttribute('aria-label'), c.tabIndex])
const focused = (name) => expect(document.activeElement?.getAttribute('aria-label'), 'element with the focus').toBe(name)

test('the keyboard moves through the sheet', async () => {
  start({ A1: '1', B2: '=A1' })
  expect(chosen(), 'chosen cell at first').toEqual([['A1', 0]])
  await user.click(cell('A2'))
  await user.keyboard('{ArrowUp}{ArrowUp}{ArrowRight}{ArrowDown}')
  expect(chosen(), 'chosen cell').toEqual([['B2', 0]])
  focused('B2')
  await user.keyboard('{Enter}')
  focused('Edit B2')
  await user.keyboard('+1{Enter}')
  expect([shown('B2'), chosen()], 'after Enter').toEqual([['2'], [['B3', 0]]])
  focused('B3')
  await user.keyboard('=A1*9{Enter}')
  expect(shown('B3'), 'after typing into the cell').toEqual(['9'])
  await user.keyboard('{ArrowUp}{Delete}')
  expect(shown('B3'), 'after Delete').toEqual([''])
}, { stage: 2 })

test('changes can be taken back', async () => {
  start({ A1: '1', B1: '=A1' })
  await user.click(cell('A1'))
  await user.keyboard('2{Enter}{ArrowUp}3{Enter}')
  expect(shown('A1', 'B1'), 'after two changes').toEqual(['3', '3'])
  await user.keyboard('{Control>}z{/Control}')
  expect(shown('A1', 'B1'), 'one step back').toEqual(['2', '2'])
  await user.keyboard('{Control>}zz{/Control}')
  expect(shown('A1', 'B1'), 'at the beginning').toEqual(['1', '1'])
  await user.keyboard('{Control>}{Shift>}z{/Shift}{/Control}')
  expect(shown('A1'), 'one step forward').toEqual(['2'])
  await user.keyboard('{ArrowUp}{ArrowUp}7{Enter}{Control>}{Shift>}z{/Shift}{/Control}')
  expect(shown('A1'), 'after a new change').toEqual(['7'])
}, { stage: 2 })

test('copies the cell above', async () => {
  start({ A1: '1', A2: '2', A3: '3', B1: '10', B2: '20', C1: '=A1+B1*2', C4: 'Room 1' })
  await user.click(cell('C2'))
  await user.keyboard('{Control>}d{/Control}{ArrowDown}{Control>}d{/Control}')
  expect(shown('C1', 'C2', 'C3'), 'C1, C2, C3').toEqual(['21', '42', '3'])
  await user.keyboard('{Enter}')
  expect(screen.getByRole('textbox').value, 'text of C3').toBe('=A3+B3*2')
}, { stage: 2 })

test('edges, other ways to edit, and empty steps', async () => {
  start({ A1: '1', C5: 'Room 1', C1: '=SUM(A1:B2)' })
  await user.click(cell('C5'))
  await user.keyboard('{ArrowDown}{ArrowDown}{ArrowRight}')
  expect(chosen()).toEqual([['C6', 0]])
  await user.keyboard('{Meta>}d{/Meta}')
  expect(shown('C6')).toEqual(['Room 1'])
  await user.keyboard('{Enter}x{Escape}')
  focused('C6')
  await user.keyboard('{Enter}{Enter}{Meta>}z{/Meta}')
  expect(shown('C6')).toEqual([''])
  await user.click(cell('C2'))
  await user.keyboard('{Control>}d{/Control}{Enter}')
  expect(screen.getByRole('textbox').value).toBe('=SUM(A2:B3)')
}, { stage: 2, hidden: true })
