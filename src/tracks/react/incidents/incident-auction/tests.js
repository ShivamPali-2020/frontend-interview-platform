const at = (version, price, session = 5) => ({ session, version, price, bidder: `Bidder ${version}` })
/** A server that only says what a check tells it to say. */
async function start({ answer = at(1, 10_000), load = 0 } = {}) {
  const server = { offers: [] }
  mount({
    'auction.ts': {
      load: async () => (await sleep(load), answer),
      subscribe: (listener) => ((server.listener = listener), () => (server.listener = undefined)),
      bid: (price) => (server.offers.push(price), new Promise((resolve) => (server.answerOffer = resolve))),
    },
  })
  server.say = async (...messages) => {
    for (const message of messages) {
      server.listener(message)
      await sleep(40)
    }
  }
  return server
}
const price = () => Number(screen.getByRole('status').textContent.replace(/\D/g, ''))
const appears = (value) => waitFor(() => expect(price(), 'the price').toBe(value))

test('shows the price, and every new offer', async () => {
  const server = await start()
  await appears(10_000)
  await server.say(at(2, 11_000), at(3, 12_000))
  expect(price(), 'the price').toBe(12_000)
  screen.getByText(/Bidder 3/)
})

test('the first answer comes late, and the price does not fall', async () => {
  const server = await start({ load: 150, answer: at(7, 41_000) })
  await sleep(40)
  await server.say(at(8, 42_000))
  await appears(42_000)
  await sleep(250)
  expect(price(), 'the price after the late answer').toBe(42_000)
})

test('messages may overtake each other', async () => {
  const server = await start()
  await appears(10_000)
  await server.say(at(2, 11_000), at(4, 13_000), at(3, 12_000))
  expect(price(), 'the price').toBe(13_000)
  screen.getByText(/Bidder 4/)
  await server.say(at(5, 14_000))
  expect(price(), 'the price').toBe(14_000)
})

test('the answer to an own offer can be old as well', async () => {
  const server = await start({ answer: at(9, 20_000) })
  await appears(20_000)
  await user.click(screen.getByRole('button', { name: /^Offer/ }))
  expect(server.offers).toEqual([21_000])
  await server.say(at(11, 22_000))
  server.answerOffer(at(10, 21_000))
  await sleep(40)
  expect(price()).toBe(22_000)
  await user.click(screen.getByRole('button', { name: /^Offer/ }))
  server.answerOffer(at(12, 23_000))
  await appears(23_000)
}, { hidden: true })

test('the version decides, and not the price', async () => {
  const server = await start({ answer: at(9, 20_000) })
  await appears(20_000)
  await server.say(at(10, 15_000))
  expect(price()).toBe(15_000)
  await server.say(at(9, 20_000))
  expect(price()).toBe(15_000)
}, { hidden: true })

test('goes on after the server has started again', async () => {
  const server = await start({ answer: at(31, 50_000) })
  await appears(50_000)
  await server.say(at(1, 50_000, 6), at(2, 51_000, 6))
  expect(price(), 'the price').toBe(51_000)
  await server.say(at(3, 52_000, 6))
  expect(price(), 'the price').toBe(52_000)
}, { stage: 2 })

test('nothing from before the start counts any more', async () => {
  const server = await start({ answer: at(31, 50_000) })
  await appears(50_000)
  await user.click(screen.getByRole('button', { name: /^Offer/ }))
  await server.say(at(1, 50_000, 6), at(32, 51_000, 5), at(2, 53_000, 6))
  server.answerOffer(at(33, 52_000, 5))
  await sleep(40)
  expect(price()).toBe(53_000)
  await server.say(at(1, 50_000, 6))
  expect(price()).toBe(53_000)
  await server.say(at(1, 54_000, 12))
  expect(price()).toBe(54_000)
}, { stage: 2, hidden: true })
