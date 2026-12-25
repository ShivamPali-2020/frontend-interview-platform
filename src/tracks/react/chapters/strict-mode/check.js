/** A clock without waiting: the check moves it forward. */
function start() {
  const running = new Set()
  function everySecond(tick) {
    const timer = { tick }
    running.add(timer)
    return () => running.delete(timer)
  }
  mount({ 'clock.ts': { everySecond } })
  const second = () => [...running].forEach((timer) => timer.tick())
  return { running, second }
}
const press = (name) => user.click(screen.getByRole('button', { name }))
const pickles = () => screen.getAllByText('Free pickle').length

test('one free pickle, no matter how many lunches', async () => {
  start()
  for (let i = 0; i < 3; i++) await press('One more lunch')
  await screen.findByText(/^4 ×/)
  expect(pickles(), 'free pickles').toBe(1)
})

test('one free pickle in Strict Mode, too', async () => {
  start()
  await press(/Your laptop/)
  expect(pickles(), 'free pickles').toBe(1)
})

test('there is only one timer, on both laptops', async () => {
  const { running, second } = start()
  expect(running.size, 'timers on the first laptop').toBe(1)
  await press(/Your laptop/)
  expect(running.size, 'timers after the switch').toBe(1)
  second()
  await waitFor(() => expect(screen.getByRole('timer').textContent, 'the countdown after one second').toBe('14:59'))
})
