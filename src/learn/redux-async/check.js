const orders = [{ id: 1, dish: 'Paneer thali', done: false }, { id: 2, dish: 'Rajma chawal', done: true }]

/** Each entry answers one request: a list, or an error. */
function start(...answers) {
  mount({
    'api.ts': {
      fetchOrders: async () => {
        await sleep(20)
        const answer = answers.shift()
        if (answer instanceof Error) throw answer
        return answer
      },
    },
  })
}

test('a failed request shows an error, not an empty day', async () => {
  start(new Error('503'))
  await screen.findByRole('alert')
  expect(screen.queryByText(/No orders today/), 'the text for an empty day').toBe(null)
})

test('"Try again" loads the orders', async () => {
  start(new Error('503'), orders)
  await user.click(await screen.findByRole('button', { name: 'Try again' }))
  await screen.findByText('Paneer thali')
  expect(screen.queryByRole('alert'), 'the error after a success').toBe(null)
  expect(screen.queryByText('Rajma chawal'), 'an order that is done').toBe(null)
})

test('a day without orders is still possible', async () => {
  start([])
  await screen.findByText(/No orders today/)
  expect(screen.queryByRole('alert'), 'an error').toBe(null)
})

test('the sound button does not render the list', async () => {
  start(orders)
  await screen.findByText('Paneer thali')
  const lines = []
  const original = console.log
  console.log = (...args) => lines.push(args.join(' '))
  try {
    await user.click(screen.getByRole('button', { name: 'Sound: on' }))
  } finally {
    console.log = original
  }
  screen.getByRole('button', { name: 'Sound: off' })
  expect(lines.filter((line) => line.startsWith('OrderList')).length, 'renders of the list').toBe(0)
})
