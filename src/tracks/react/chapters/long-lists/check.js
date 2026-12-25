const ROW = 48
const box = () => screen.getByRole('region', { name: 'Orders' })
const rows = () => within(box()).queryAllByRole('checkbox')
const row = (id) => within(box()).queryByRole('checkbox', { name: new RegExp(`^Order ${id} `) })

/** Scrolls until this order is at the top. */
async function scrollTo(id) {
  fireEvent.scroll(box(), { target: { scrollTop: (id - 1) * ROW } })
  await waitFor(() => { if (!row(id)) throw new Error(`After scrolling, order ${id} should be on the page`) })
}

test('only a few rows are on the page, and they are the right ones', async () => {
  mount()
  await user.click(screen.getByRole('button', { name: 'Open the week' }))
  expect(rows().length, 'rows on the page').toBeAtMost(40)
  expect(!!row(1), 'order 1 is there at the start').toBe(true)
  await scrollTo(3000)
  expect(rows().length, 'rows on the page after scrolling').toBeAtMost(40)
  // Only a real browser knows sizes and places.
  const { top, bottom, height } = box().getBoundingClientRect()
  if (!height) return
  const middle = row(3003).getBoundingClientRect().top
  expect(middle >= top && middle <= bottom, 'order 3003 can be seen after scrolling to order 3000').toBe(true)
  expect(box().scrollHeight, 'the length of the whole list in pixels').toBeAtLeast(5000 * ROW)
})

test('a tick is still there after scrolling away and back', async () => {
  mount()
  await user.click(screen.getByRole('button', { name: 'Open the week' }))
  await user.click(row(2))
  expect(row(2).checked, 'order 2 is ticked').toBe(true)
  await scrollTo(4000)
  await scrollTo(1)
  expect(row(2).checked, 'order 2 is still ticked').toBe(true)
  expect(row(3).checked, 'order 3 is ticked').toBe(false)
})
