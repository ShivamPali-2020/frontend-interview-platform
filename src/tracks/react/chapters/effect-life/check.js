/** A kitchen that greets quickly and remembers who has called. */
function start() {
  const calls = []
  const open = []
  function connect({ city }, onMessage) {
    calls.push(city)
    open.push(city)
    const hello = setTimeout(() => onMessage(`Hello from ${city}`), 30)
    return {
      close() {
        clearTimeout(hello)
        open.splice(open.indexOf(city), 1)
      },
    }
  }
  mount({ 'kitchen.ts': { connect } })
  return { calls, open }
}

test('a hello does not open another line', async () => {
  const { calls } = start()
  await screen.findByText('Hello from Pune')
  await sleep(200)
  expect(calls, 'calls').toEqual(['Pune'])
})

test('a letter does not open another line', async () => {
  const { calls } = start()
  await user.type(screen.getByRole('textbox', { name: 'Message' }), 'Rice')
  expect(calls, 'calls').toEqual(['Pune'])
})

test('another kitchen gets a line, and all messages stay', async () => {
  const { open } = start()
  await screen.findByText('Hello from Pune')
  await user.click(screen.getByRole('button', { name: 'Mumbai' }))
  await screen.findByText('Hello from Mumbai')
  expect(open, 'open lines').toEqual(['Mumbai'])
  expect(!!screen.queryByText('Hello from Pune'), 'the hello from Pune is still there').toBe(true)
})
