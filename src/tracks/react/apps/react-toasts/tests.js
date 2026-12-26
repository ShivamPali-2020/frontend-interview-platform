const start = (STAY = 60_000) => mount({ 'settings.ts': { STAY } })
const click = (name) => user.click(screen.getByRole('button', { name }))
const sent = (n) => `Order ${n} is on its way`
const ship = async (...numbers) => {
  for (const n of numbers) {
    await click(`Ship Order ${n}`)
    await sleep(30)
  }
}
const shown = () => within(screen.getByRole('status')).queryAllByRole('button', { name: /^Close/ }).map((b) => b.getAttribute('aria-label').slice(7))

test('shows what code outside of components says', async () => {
  start()
  expect(screen.getByRole('status').textContent, 'text before the first message').toBe('')
  await ship(1, 2)
  expect(shown(), 'messages').toEqual([sent(1), sent(2)])
  within(screen.getByRole('status')).getByText(sent(1))
})

test('every message has its own time', async () => {
  start(700)
  await ship(1)
  await sleep(350)
  await ship(2)
  expect(shown(), 'messages').toEqual([sent(1), sent(2)])
  await sleep(450)
  expect(shown(), 'after the time of the first one').toEqual([sent(2)])
  await waitFor(() => expect(shown(), 'after the time of the second one').toEqual([]))
})

test('Close takes away one message', async () => {
  start()
  await ship(1, 2, 3)
  await click(`Close: ${sent(2)}`)
  expect(shown(), 'messages').toEqual([sent(1), sent(3)])
})

test('the same text twice is two messages', async () => {
  start(800)
  await ship(1)
  await sleep(300)
  await ship(1)
  expect(shown()).toEqual([sent(1), sent(1)])
  await user.click(screen.getAllByRole('button', { name: `Close: ${sent(1)}` })[0])
  expect(shown()).toEqual([sent(1)])
  await sleep(550)
  expect(shown()).toEqual([sent(1)])
  await waitFor(() => expect(shown()).toEqual([]))
}, { hidden: true })

test('waits while somebody reads', async () => {
  start(600)
  await ship(1)
  await sleep(200)
  const text = screen.getByText(sent(1))
  await user.hover(text)
  await sleep(700)
  expect(shown(), 'under the pointer').toEqual([sent(1)])
  await user.unhover(text)
  await sleep(150)
  expect(shown(), 'soon after the pointer has left').toEqual([sent(1)])
  await sleep(350)
  expect(shown(), 'after the rest of the time').toEqual([])
}, { stage: 2 })

test('shows three, and the others wait', async () => {
  start(1500)
  await ship(1, 2, 3, 4)
  expect(shown(), 'messages').toEqual([1, 2, 3].map(sent))
  await sleep(400)
  await click(`Close: ${sent(2)}`)
  expect(shown(), 'after closing one').toEqual([1, 3, 4].map(sent))
  await sleep(1250)
  expect(shown(), 'later').toEqual([sent(4)])
}, { stage: 2 })

test('deleting can be undone', async () => {
  start()
  await click('Delete Order 2')
  expect(screen.queryByText('Order 2'), 'the order').toBe(null)
  await click('Undo')
  screen.getByText('Order 2')
  expect(shown(), 'messages').toEqual([])
}, { stage: 2 })

test('the keyboard holds a message as well', async () => {
  start(500)
  await ship(1, 2)
  const button = screen.getByRole('button', { name: `Close: ${sent(1)}` })
  button.focus()
  await user.hover(button)
  await user.unhover(button)
  await sleep(650)
  expect(shown()).toEqual([sent(1)])
  button.blur()
  await waitFor(() => expect(shown()).toEqual([]))
}, { stage: 2, hidden: true })
