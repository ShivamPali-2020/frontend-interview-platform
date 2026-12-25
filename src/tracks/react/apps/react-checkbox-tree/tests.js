const hospital = [
  { id: 'a', name: 'North', children: [
    { id: 'b', name: 'Floor one', children: [{ id: 'd1', name: 'Kitchen' }, { id: 'd2', name: 'Office' }] },
    { id: 'c', name: 'Floor two', children: [{ id: 'd3', name: 'Lab' }] },
    { id: 'e', name: 'Attic', children: [{ id: 'f', name: 'Boxes', children: [] }] },
  ] },
  { id: 'd4', name: 'Garage' },
]
const withPharmacy = [{ id: 'a', name: 'North', children: [
  { id: 'd1', name: 'Kitchen' }, { id: 'd2', name: 'Pharmacy', fixed: true }, { id: 'd3', name: 'Lab kitchen' },
  { id: 's', name: 'Safe rooms', children: [{ id: 'd4', name: 'Vault', fixed: true }] },
] }]
function start(opened = [], places = hospital) {
  const saved = []
  mount({ 'data.ts': { hospital: places, opened }, 'api.ts': { saveCard: async (changes) => void saved.push(changes) } })
  return saved
}
const box = (name) => screen.getByRole('checkbox', { name })
const state = (name) => (box(name).indeterminate ? 'half' : box(name).checked ? 'yes' : 'no')
const show = async (...names) => { for (const name of names) await user.click(screen.getByRole('button', { name: `Show ${name}` })) }

test('groups open and close', async () => {
  start()
  expect(screen.getAllByRole('checkbox').length, 'checkboxes at first').toBe(2)
  expect(screen.getByRole('button', { name: 'Show North' }).getAttribute('aria-expanded'), 'aria-expanded').toBe('false')
  await show('North', 'Floor one')
  box('Kitchen')
  await show('North')
  expect(screen.queryByRole('checkbox', { name: 'Kitchen' }), 'a door in a closed group').toBe(null)
  expect(screen.queryByRole('checkbox', { name: 'Floor one' }), 'a group in a closed group').toBe(null)
})

test('a group shows the sum of its doors', async () => {
  start(['d1', 'd4'])
  screen.getByText('2 of 4 doors')
  expect([state('North'), state('Garage')], 'North and Garage').toEqual(['half', 'yes'])
  await show('North', 'Floor one')
  await user.click(box('Office'))
  expect([state('Floor one'), state('North')], 'Floor one and North').toEqual(['yes', 'half'])
  await user.click(box('Floor two'))
  expect(state('North'), 'North with all doors').toBe('yes')
  screen.getByText('4 of 4 doors')
  await user.click(box('Kitchen'))
  expect([state('Floor one'), state('North')], 'after taking one away').toEqual(['half', 'half'])
})

test('a click on a group changes all its doors', async () => {
  start(['d1'])
  await user.click(box('North'))
  screen.getByText('3 of 4 doors')
  await show('North', 'Floor one', 'Floor two')
  expect(['Kitchen', 'Office', 'Lab'].map(state), 'doors').toEqual(['yes', 'yes', 'yes'])
  await user.click(box('North'))
  screen.getByText('0 of 4 doors')
  expect(['Kitchen', 'Floor one', 'North'].map(state), 'afterwards').toEqual(['no', 'no', 'no'])
})

test('groups without doors', async () => {
  start(['d1', 'd2', 'd3'])
  expect(state('North')).toBe('yes')
  await show('North', 'Attic')
  for (const name of ['Attic', 'Boxes']) expect([state(name), box(name).disabled]).toEqual(['no', true])
}, { hidden: true })

test('fixed doors stay as they are', async () => {
  start([], withPharmacy)
  await show('North')
  expect([box('Pharmacy').disabled, box('Safe rooms').disabled, box('Kitchen').disabled], 'Pharmacy, Safe rooms and Kitchen disabled').toEqual([true, true, false])
  await user.click(box('North'))
  expect(['Kitchen', 'Pharmacy', 'North'].map(state), 'after a click on the group').toEqual(['yes', 'no', 'half'])
  await user.click(box('North'))
  expect(['Kitchen', 'Lab kitchen', 'North'].map(state), 'after another click').toEqual(['no', 'no', 'no'])
}, { stage: 2 })

test('finds doors, and changes only what is shown', async () => {
  start(['d4'])
  await user.type(screen.getByLabelText('Find a door'), 'KIT')
  expect(screen.getAllByRole('checkbox').length, 'North, Floor one and Kitchen').toBe(3)
  await user.click(box('North'))
  expect(state('North'), 'North while searching').toBe('yes')
  screen.getByText('2 of 4 doors')
  await user.clear(screen.getByLabelText('Find a door'))
  expect(state('North'), 'North afterwards').toBe('half')
  expect(screen.getAllByRole('checkbox').length, 'checkboxes afterwards').toBe(2)
}, { stage: 2 })

test('saves only the differences', async () => {
  const saved = start(['d1', 'd4'])
  const button = screen.getByRole('button', { name: 'Save' })
  expect(button.disabled, 'Save disabled at first').toBe(true)
  await user.click(box('Garage'))
  await user.click(box('North'))
  await user.click(button)
  expect(saved.map(({ added, removed }) => [[...added].sort(), removed]), 'saved').toEqual([[['d2', 'd3'], ['d4']]])
  await waitFor(() => expect(button.disabled, 'Save disabled afterwards').toBe(true))
}, { stage: 2 })

test('fixed doors that are open, and going back to the start', async () => {
  const saved = start(['d2', 'd4'], withPharmacy)
  await user.click(box('North'))
  expect(state('North')).toBe('yes')
  await user.click(box('North'))
  expect(state('North')).toBe('half')
  screen.getByText('2 of 4 doors')
  expect(screen.getByRole('button', { name: 'Save' }).disabled).toBe(true)
  await user.click(box('North'))
  await user.click(screen.getByRole('button', { name: 'Save' }))
  await waitFor(() => expect(screen.getByRole('button', { name: 'Save' }).disabled).toBe(true))
  await show('North')
  await user.click(box('Kitchen'))
  await user.click(screen.getByRole('button', { name: 'Save' }))
  expect(saved[1]).toEqual({ added: [], removed: ['d1'] })
}, { stage: 2, hidden: true })
