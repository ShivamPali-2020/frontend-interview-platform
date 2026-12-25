// The clock of the phone, which a check can move. The timers of the page do not notice it, as in a sleep.
const real = { date: Date.now, time: performance.now.bind(performance) }
let slept = 0
Date.now = () => real.date() + slept
performance.now = () => real.time() + slept
const sleepFor = (ms) => { slept += ms }

/** A server that answers only when a check tells it to. */
function start({ taken = [] } = {}) {
  slept = 0
  const server = { taken: new Set(taken), loads: 0, holds: [], released: [], pays: [] }
  class Taken extends Error {}
  let keys = 0
  mount({
    'api.ts': {
      Taken,
      WAIT: 60,
      newKey: () => `key-${++keys}`,
      async loadSeats() {
        server.loads++
        return ['A1', 'A2', 'A3'].map((id) => ({ id, isFree: !server.taken.has(id) }))
      },
      hold: (seat) => new Promise((resolve, reject) => {
        const id = `hold-${server.holds.length + 1}`
        // The server lives in another time.
        server.holds.push({ seat, ok: (ms) => { server.taken.add(seat); resolve({ id, seat, now: 5000, until: 5000 + ms }) }, late: () => { server.taken.add(seat); reject(new Taken()) } })
      }),
      async release(id) { server.released.push(id) },
      pay: (id, key) => new Promise((resolve, reject) => { server.pays.push({ id, key, answer: resolve, silence: () => reject(new Error('No answer')) }) }),
    },
  })
  return server
}
const settle = () => sleep(30)
const seat = (id) => screen.getByRole('button', { name: id })
const button = (name) => screen.queryByRole('button', { name })
const text = () => document.body.textContent
const clock = () => screen.queryByRole('timer')?.textContent
/** Taps on a seat, and gets the question that the server hears. */
async function tap(server, id) {
  const count = server.holds.length
  await waitFor(() => expect(seat(id).disabled, `${id} cannot be tapped`).toBe(false))
  fireEvent.click(seat(id))
  await waitFor(() => expect(server.holds.length, 'questions to the server').toBe(count + 1))
  return server.holds[count]
}
async function take(server, id, ms = 300_000) {
  const question = await tap(server, id)
  question.ok(ms)
  await waitFor(() => expect(text().includes(`Your seat: ${id}`), `Your seat: ${id}`).toBe(true))
}

test('a seat is yours when the server says so', async () => {
  const server = start()
  const question = await tap(server, 'A1')
  await settle()
  expect([question.seat, text().includes('Your seat'), seat('A2').disabled], 'the seat that was asked for, “Your seat” before the answer, and whether A2 is disabled').toEqual(['A1', false, true])
  question.ok(300_000)
  await waitFor(() => expect(text().includes('Your seat: A1'), 'Your seat: A1').toBe(true))
  await settle()
  expect([clock(), seat('A1').getAttribute('aria-pressed'), seat('A2').disabled], 'the time, aria-pressed of A1, and whether A2 is disabled').toEqual(['5:00', 'true', false])
})

test('somebody was faster', async () => {
  const server = start()
  const question = await tap(server, 'A1')
  const before = server.loads
  question.late()
  expect((await screen.findByRole('alert')).textContent, 'the alert').toBe('Somebody was faster')
  await waitFor(() => expect(server.loads, 'how often the map was loaded').toBe(before + 1))
  await waitFor(() => expect([seat('A1').disabled, seat('A2').disabled], 'whether A1 and A2 are disabled').toEqual([true, false]))
  expect(text().includes('Your seat'), 'Your seat').toBe(false)
  await tap(server, 'A2')
  expect(screen.queryByRole('alert'), 'the alert after the next tap').toBe(null)
})

test('the time comes from the server', async () => {
  const server = start()
  await take(server, 'A1', 65_000)
  await waitFor(() => expect(clock(), 'the time for 65 seconds').toBe('1:05'))
  await waitFor(() => expect(clock(), 'the time a moment later').toBe('1:04'), { timeout: 2500 })
})

test('at zero, the seat is not yours any more', async () => {
  const server = start()
  await take(server, 'A1', 1100)
  await settle()
  const before = server.loads
  expect((await screen.findByRole('alert', {}, { timeout: 3000 })).textContent, 'the alert').toBe('Your time is over')
  expect([clock(), text().includes('Your seat')], 'the timer, and “Your seat”').toEqual([undefined, false])
  await waitFor(() => expect(server.loads, 'how often the map was loaded').toBe(before + 1))
})

test('you can give it back', async () => {
  const server = start()
  await take(server, 'A1')
  await settle()
  const before = server.loads
  fireEvent.click(button('Give it back'))
  await waitFor(() => expect(server.released, 'what was given back').toEqual(['hold-1']))
  await waitFor(() => expect(server.loads, 'how often the map was loaded').toBe(before + 1))
  expect([clock(), text().includes('Your seat')], 'the timer, and “Your seat”').toEqual([undefined, false])
})

test('after a sleep, the time is right at once', async () => {
  const server = start()
  await take(server, 'A1')
  sleepFor(60_000)
  await waitFor(() => expect(['4:00', '3:59'].includes(clock()), `4:00 after a sleep of a minute (it says ${clock()})`).toBe(true), { timeout: 2000 })
  sleepFor(300_000)
  expect((await screen.findByRole('alert', {}, { timeout: 2000 })).textContent, 'the alert after a sleep that was too long').toBe('Your time is over')
}, { hidden: true })

test('another seat: the old one stays until the new one is yours', async () => {
  const server = start()
  await take(server, 'A1')
  const question = await tap(server, 'A2')
  await settle()
  expect([server.released.length, text().includes('Your seat: A1')], 'seats that were given back, and “Your seat: A1”, before the answer').toEqual([0, true])
  question.ok(300_000)
  await waitFor(() => expect(text().includes('Your seat: A2'), 'Your seat: A2').toBe(true))
  await waitFor(() => expect(server.released, 'what was given back').toEqual(['hold-1']))
}, { hidden: true })

test('if the other seat is taken, you keep yours', async () => {
  const server = start()
  await take(server, 'A1')
  const question = await tap(server, 'A2')
  question.late()
  await screen.findByText('Somebody was faster')
  await settle()
  expect([server.released.length, text().includes('Your seat: A1'), clock()], 'seats that were given back, “Your seat: A1”, and the time').toEqual([0, true, '5:00'])
}, { hidden: true })

test('without an answer, the same payment is sent again', async () => {
  const server = start()
  await take(server, 'A1')
  await waitFor(() => expect(button('Pay')?.disabled, 'whether Pay is disabled').toBe(false))
  fireEvent.click(button('Pay'))
  await screen.findByText('Paying…')
  server.pays[0].silence()
  await screen.findByText('We do not know yet…')
  await waitFor(() => expect(server.pays.length, 'payments').toBe(2))
  expect(server.pays.map(({ id, key }) => `${id} ${key}`), 'the hold and the key of both').toEqual(['hold-1 key-1', 'hold-1 key-1'])
  server.pays[1].answer('paid')
  await screen.findByText('A1 is paid')
  expect([clock(), button('Pay')], 'the timer, and the button Pay').toEqual([undefined, null])
}, { stage: 2 })

test('two taps are one payment', async () => {
  const server = start()
  await take(server, 'A1')
  await waitFor(() => expect(button('Pay')?.disabled, 'whether Pay is disabled').toBe(false))
  fireEvent.click(button('Pay'))
  await settle()
  fireEvent.click(button('Pay'))
  await settle()
  expect([server.pays.length, button('Pay').disabled, button('Give it back').disabled, seat('A2').disabled], 'payments, and whether Pay, Give it back and A2 are disabled').toEqual([1, true, true, true])
}, { stage: 2 })

test('after a refusal, the next payment is a new one', async () => {
  const server = start()
  await take(server, 'A1')
  await waitFor(() => expect(button('Pay')?.disabled, 'whether Pay is disabled').toBe(false))
  fireEvent.click(button('Pay'))
  await waitFor(() => expect(server.pays.length, 'payments').toBe(1))
  server.pays[0].answer('refused')
  expect((await screen.findByRole('alert')).textContent, 'the alert').toBe('The payment was refused')
  expect(text().includes('Your seat: A1'), 'Your seat: A1').toBe(true)
  await waitFor(() => expect(button('Pay')?.disabled, 'whether Pay is disabled').toBe(false))
  fireEvent.click(button('Pay'))
  await waitFor(() => expect(server.pays.map(({ key }) => key), 'the keys').toEqual(['key-1', 'key-2']))
}, { stage: 2, hidden: true })

test('the end of the time does not interrupt a payment', async () => {
  const server = start()
  await take(server, 'A1', 60_000)
  await waitFor(() => expect(button('Pay')?.disabled, 'whether Pay is disabled').toBe(false))
  fireEvent.click(button('Pay'))
  await waitFor(() => expect(server.pays.length, 'payments').toBe(1))
  sleepFor(70_000)
  await sleep(1200)
  expect([screen.queryByRole('alert'), text().includes('Your seat: A1')], 'an alert, and “Your seat: A1”, while the payment is on its way').toEqual([null, true])
  server.pays[0].answer('paid')
  await screen.findByText('A1 is paid')
}, { stage: 2, hidden: true })

test('a payment that comes too late', async () => {
  const server = start()
  await take(server, 'A1')
  await waitFor(() => expect(button('Pay')?.disabled, 'whether Pay is disabled').toBe(false))
  fireEvent.click(button('Pay'))
  await waitFor(() => expect(server.pays.length, 'payments').toBe(1))
  const before = server.loads
  server.pays[0].answer('expired')
  expect((await screen.findByRole('alert')).textContent, 'the alert').toBe('Your time is over. You have not paid.')
  await waitFor(() => expect(server.loads, 'how often the map was loaded').toBe(before + 1))
  expect([clock(), text().includes('Your seat')], 'the timer, and “Your seat”').toEqual([undefined, false])
}, { stage: 2, hidden: true })
