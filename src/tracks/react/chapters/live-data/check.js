/** Feeds that only say what the check wants. */
function start() {
  const feeds = {}
  mount({
    'feed.ts': {
      openFeed(order) {
        const feed = { open: true, close: () => (feed.open = false) }
        return (feeds[order] = feed)
      },
    },
  })
  return async (order, number, metres) => {
    if (feeds[order].open) feeds[order].onmessage?.({ number, metres })
    await sleep(30)
  }
}
const text = () => screen.getByRole('status').textContent

test('the rider never drives backwards', async () => {
  const send = start()
  await send(7, 1, 100)
  await send(7, 2, 200)
  await send(7, 4, 400)
  await send(7, 3, 300) // late
  expect(text(), 'the place after a late message').toBe('The rider has come 400 metres.')
  await send(7, 4, 400) // twice
  await send(7, 5, 500)
  expect(text(), 'the place after a new message').toBe('The rider has come 500 metres.')
})

test('another order shows its own rider', async () => {
  const send = start()
  for (const n of [1, 2, 3, 4, 5]) await send(7, n, n * 100)
  await user.click(screen.getByRole('button', { name: 'Order 8' }))
  expect(text().includes('500'), 'order 8 shows the place of the other rider').toBe(false)
  await send(8, 1, 30)
  expect(text(), 'the place after the first message for order 8').toBe('The rider has come 30 metres.')
  await user.click(screen.getByRole('button', { name: 'Order 7' }))
  await send(7, 6, 600)
  expect(text(), 'back at order 7').toBe('The rider has come 600 metres.')
})
