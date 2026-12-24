const opener = () => screen.getByRole('button', { name: 'Delete project', hidden: true })
const dialog = () => screen.queryByRole('dialog', { name: 'Delete project?' })
const focused = (element) => waitFor(() => expect(document.activeElement === element, `focus on "${element.textContent}"`).toBe(true))
async function open() {
  document.body.style.overflow = ''
  mount()
  await user.click(opener())
  return screen.findByRole('dialog', { name: 'Delete project?' })
}

test('opens on demand, outside #root', async () => {
  mount()
  expect(screen.queryByRole('dialog'), 'dialog before pressing').toBe(null)
  const element = await open()
  expect(element.getAttribute('aria-modal'), 'aria-modal').toBe('true')
  expect(document.getElementById('root').contains(element), 'inside #root').toBe(false)
})

test('Cancel and Escape close it', async () => {
  const element = await open()
  await user.click(within(element).getByRole('button', { name: 'Cancel' }))
  await waitFor(() => expect(dialog(), 'dialog after Cancel').toBe(null))
  await user.click(opener())
  await screen.findByRole('dialog')
  await user.keyboard('{Escape}')
  await waitFor(() => expect(dialog(), 'dialog after Escape').toBe(null))
})

test('focus moves in and comes back', async () => {
  const element = await open()
  await focused(within(element).getByRole('button', { name: 'Cancel' }))
  await user.keyboard('{Escape}')
  await focused(opener())
})

test('deletes the project', async () => {
  const element = await open()
  await user.click(within(element).getByRole('button', { name: 'Delete' }))
  await waitFor(() => expect(screen.getByRole('status').textContent, 'status').toBe('Project deleted'))
  expect(dialog(), 'dialog').toBe(null)
})

test('only the backdrop itself closes it', async () => {
  const element = await open()
  await user.click(within(element).getByText('Delete project?'))
  await user.click(element)
  expect(dialog() === null).toBe(false)
  fireEvent.click(screen.getByTestId('backdrop'))
  await waitFor(() => expect(dialog()).toBe(null))
  await focused(opener())
  await user.keyboard('{Escape}')
  expect(dialog()).toBe(null)
}, { hidden: true })

test('Tab stays inside', async () => {
  const element = await open()
  const buttons = within(element).getAllByRole('button')
  await focused(within(element).getByRole('button', { name: 'Cancel' }))
  for (let i = 0; i < buttons.length + 1; i++) {
    await user.tab()
    expect(element.contains(document.activeElement), 'focus inside the dialog').toBe(true)
  }
  buttons[0].focus()
  await user.tab({ shift: true })
  expect(document.activeElement === buttons.at(-1), 'wraps to the last control').toBe(true)
}, { stage: 2 })

test('Escape closes only the top dialog', async () => {
  const element = await open()
  const more = within(element).getByRole('button', { name: 'Learn more' })
  await user.click(more)
  await screen.findByRole('dialog', { name: 'About deletion' })
  await user.keyboard('{Escape}')
  await waitFor(() => expect(screen.queryByRole('dialog', { name: 'About deletion' }), 'second dialog').toBe(null))
  expect(dialog() === null, 'first dialog closed').toBe(false)
  await focused(screen.getByRole('button', { name: 'Learn more' }))
}, { stage: 2 })

test('locks the page and releases it', async () => {
  const root = () => document.getElementById('root')
  await open()
  expect(document.body.style.overflow, 'overflow while open').toBe('hidden')
  expect(!!root().inert, 'inert while open').toBe(true)
  await user.keyboard('{Escape}')
  await waitFor(() => expect(document.body.style.overflow, 'overflow after closing').toBe(''))
  expect(!!root().inert, 'inert after closing').toBe(false)
}, { stage: 2 })

test('two dialogs share one lock', async () => {
  mount()
  document.body.style.overflow = 'scroll'
  await user.click(opener())
  await user.click(await screen.findByRole('button', { name: 'Learn more' }))
  const about = await screen.findByRole('dialog', { name: 'About deletion' })
  await focused(within(about).getByRole('button', { name: 'Close' }))
  await user.tab()
  expect(about.contains(document.activeElement)).toBe(true)
  await user.click(within(about).getByRole('button', { name: 'Close' }))
  await waitFor(() => expect(screen.queryByRole('dialog', { name: 'About deletion' })).toBe(null))
  expect([document.body.style.overflow, !!document.getElementById('root').inert]).toEqual(['hidden', true])
  await user.keyboard('{Escape}')
  await waitFor(() => expect(document.body.style.overflow).toBe('scroll'))
  await focused(opener())
  document.body.style.overflow = ''
}, { stage: 2, hidden: true })
