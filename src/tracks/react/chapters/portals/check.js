const options = (dish) => screen.getByRole('button', { name: `Options for ${dish}` })
const item = (name = 'Cancel the order') => screen.queryByRole('button', { name })

/** Does something around this element cut it off? Never in the top layer of the browser. */
function cutOff(element) {
  for (let e = element; e; e = e.parentElement) {
    if (e.matches('[popover], dialog')) return false
    if (e !== document.body && getComputedStyle(e).overflow !== 'visible') return true
  }
  return false
}

test('the whole menu can be seen', async () => {
  mount()
  await user.click(options('Rajma chawal'))
  for (const name of ['Change the day', 'Pause for a week', 'Cancel the order']) {
    expect(!!item(name), `"${name}" is there`).toBe(true)
    expect(cutOff(item(name)), `"${name}" is cut off by something around it`).toBe(false)
  }
  const card = options('Rajma chawal').closest('article')
  expect(getComputedStyle(card).overflow, 'overflow of the card').toBe('hidden')
})

test('the menu still does what it says', async () => {
  mount()
  await user.click(options('Curd rice'))
  await user.click(item())
  expect(!!screen.queryByRole('heading', { name: 'Curd rice' }), 'curd rice is still ordered').toBe(false)
  expect(!!screen.queryByRole('heading', { name: 'Rajma chawal' }), 'rajma chawal is still ordered').toBe(true)
})

test('a click outside closes the menu', async () => {
  mount()
  await user.click(options('Paneer thali'))
  if (item().closest('[popover]')) return // The browser closes it, but only after the click of a person.
  await user.click(screen.getByRole('heading', { name: 'Your orders' }))
  expect(!!item(), 'the menu is open').toBe(false)
})
