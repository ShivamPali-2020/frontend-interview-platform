const makeTree = () => ({
  id: '1', name: 'project', children: [
    { id: '2', name: 'notes.md' },
    { id: '3', name: 'src', children: [
      { id: '4', name: 'zoo.ts' },
      { id: '5', name: 'App.ts' },
      { id: '6', name: 'ui', children: [{ id: '7', name: 'deep', children: [{ id: '8', name: 'icon.svg' }] }] },
    ] },
    { id: '9', name: 'Assets', children: [{ id: '10', name: 'logo.svg' }] },
    { id: '11', name: 'About.md' },
  ],
})
const start = () => { const tree = makeTree(); mount({ 'data.ts': { tree } }); return tree }
const names = () => screen.queryAllByRole('treeitem').map((item) => item.getAttribute('aria-label'))
const item = (name) => screen.getByRole('treeitem', { name })
const click = async (...all) => { for (const name of all) await user.click(screen.getByText(name)) }
const press = (name) => user.click(screen.getByRole('button', { name }))
const TOP = ['project', 'Assets', 'src', 'About.md', 'notes.md']

test('starts with the top folder open, in order', () => {
  start()
  screen.getByRole('tree', { name: 'Files' })
  expect(names(), 'items').toEqual(TOP)
  expect([item('project').getAttribute('aria-expanded'), item('src').getAttribute('aria-expanded'), item('notes.md').getAttribute('aria-expanded')], 'aria-expanded of project, src and notes.md').toEqual(['true', 'false', null])
})

test('opens folders at any depth', async () => {
  start()
  await click('src', 'ui', 'deep')
  expect(names(), 'items').toEqual(['project', 'Assets', 'src', 'ui', 'deep', 'icon.svg', 'App.ts', 'zoo.ts', 'About.md', 'notes.md'])
  await click('src')
  expect(names(), 'after closing src').toEqual(TOP)
})

test('creates a file deep inside', async () => {
  start()
  await click('src', 'ui')
  await press('New file in deep')
  const field = await screen.findByLabelText('Name')
  expect(document.activeElement === field, 'Name focused').toBe(true)
  await user.keyboard(' Arrow.svg {Enter}')
  await waitFor(() => expect(names().slice(4, 7), 'contents of deep').toEqual(['deep', 'Arrow.svg', 'icon.svg']))
  expect(screen.queryByLabelText('Name'), 'Name field').toBe(null)
})

test('refuses empty and existing names', async () => {
  start()
  await press('New file in project')
  await screen.findByLabelText('Name')
  await user.keyboard('  {Enter}')
  await screen.findByText('Enter a name')
  await user.keyboard('{Escape}')
  await press('New file in project')
  await screen.findByLabelText('Name')
  await user.keyboard('NOTES.md{Enter}')
  await screen.findByText('NOTES.md already exists')
  await user.keyboard('{Escape}')
  expect(screen.queryByLabelText('Name'), 'Name field').toBe(null)
  expect(names(), 'items').toEqual(TOP)
})

test('deletes files and folders', async () => {
  start()
  await click('Assets', 'src')
  await press('Delete App.ts')
  await press('Delete ui')
  expect(names(), 'items').toEqual(['project', 'Assets', 'logo.svg', 'src', 'zoo.ts', 'About.md', 'notes.md'])
  expect(screen.queryByRole('button', { name: 'Delete project' }), 'Delete project').toBe(null)
})

test('leaves the data alone and allows the same name elsewhere', async () => {
  const tree = start()
  await press('New file in src')
  await screen.findByLabelText('Name')
  await user.keyboard('notes.md{Enter}')
  await waitFor(() => expect(screen.getAllByRole('treeitem', { name: 'notes.md' }).length).toBe(2))
  await press('Delete Assets')
  expect(item('src').getAttribute('aria-expanded')).toBe('true')
  expect(tree).toEqual(makeTree())
}, { hidden: true })

const focused = () => document.activeElement?.getAttribute('aria-label')
const keys = async (...all) => { const seen = []; for (const key of all) { await user.keyboard(`{${key}}`); seen.push(focused()) } return seen }
const stops = () => screen.getAllByRole('treeitem').filter((i) => i.getAttribute('tabindex') === '0').map((i) => i.getAttribute('aria-label'))

test('arrow keys walk through the tree', async () => {
  start()
  expect(stops(), 'items with tabindex 0').toEqual(['project'])
  item('project').focus()
  expect(await keys('ArrowDown', 'ArrowDown', 'ArrowRight', 'ArrowRight', 'ArrowDown'), 'focus after each key').toEqual(['Assets', 'src', 'src', 'ui', 'App.ts'])
  expect(stops(), 'items with tabindex 0').toEqual(['App.ts'])
  expect(await keys('ArrowLeft', 'ArrowLeft', 'ArrowUp', 'End', 'Home'), 'focus after each key').toEqual(['src', 'src', 'Assets', 'notes.md', 'project'])
  expect(item('src').getAttribute('aria-expanded'), 'src aria-expanded').toBe('false')
}, { stage: 2 })

test('Enter opens and closes', async () => {
  start()
  item('src').focus()
  await user.keyboard('{Enter}')
  expect(names().includes('ui'), 'contents visible').toBe(true)
  await user.keyboard('{Enter}')
  expect(names(), 'items').toEqual(TOP)
}, { stage: 2 })

test('finds files and restores the folders', async () => {
  start()
  await click('Assets')
  await user.type(screen.getByLabelText('Find file'), 'ICON')
  expect(names(), 'items').toEqual(['project', 'src', 'ui', 'deep', 'icon.svg'])
  await user.clear(screen.getByLabelText('Find file'))
  expect(names(), 'after clearing').toEqual(['project', 'Assets', 'logo.svg', 'src', 'About.md', 'notes.md'])
  await user.type(screen.getByLabelText('Find file'), 'xyz')
  await screen.findByText('No files found')
}, { stage: 2 })

test('focus moves to the parent after deleting', async () => {
  start()
  await click('src')
  await press('Delete zoo.ts')
  await waitFor(() => expect(focused(), 'focus').toBe('src'))
}, { stage: 2 })

test('keys at the edges, and while typing a name', async () => {
  start()
  item('project').focus()
  expect(await keys('ArrowUp', 'End', 'ArrowDown', 'ArrowRight', 'ArrowLeft')).toEqual(['project', 'notes.md', 'notes.md', 'notes.md', 'project'])
  await press('New file in project')
  const field = await screen.findByLabelText('Name')
  await user.keyboard('ab{ArrowLeft}{Home}c')
  expect([field.value, document.activeElement === field]).toEqual(['cab', true])
}, { stage: 2, hidden: true })

test('one tab stop remains when the focused item disappears', async () => {
  start()
  await click('src')
  item('App.ts').focus()
  await click('src')
  expect(stops().length).toBe(1)
  await user.type(screen.getByLabelText('Find file'), 'logo')
  expect(stops().length).toBe(1)
}, { stage: 2, hidden: true })
