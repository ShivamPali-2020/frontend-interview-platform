/** `wait` says how long each doctor waits for an answer, in milliseconds. */
function start(wait = {}) {
  const asked = []
  mount({
    'server.ts': {
      nextPatient: async (doctor) => {
        asked.push(doctor)
        await sleep(wait[doctor] ?? 15)
        return { name: `Patient of ${doctor}`, reason: 'Checkup', room: 1 }
      },
    },
  })
  return asked
}
const press = (name) => user.click(screen.getByRole('button', { name }))
const tab = (name) => user.click(screen.getByRole('tab', { name }))
const shown = () => /Patient of (sen|iyer)/.exec(document.body.textContent)?.[0] ?? 'nobody'
const appears = (doctor) => waitFor(() => screen.getByText(`Patient of ${doctor}`))

test('shows who comes next', async () => {
  start()
  expect(shown(), 'on the locked tablet').toBe('nobody')
  await press('Dr. Sen')
  await appears('sen')
})

test('the next doctor does not see the patient of a colleague', async () => {
  start()
  await press('Dr. Sen')
  await appears('sen')
  await press('Dr. Iyer')
  expect(shown() === 'Patient of sen', 'Dr. Iyer sees the patient of Dr. Sen').toBe(false)
  await appears('iyer')
})

test('also not when the tablet was locked in between', async () => {
  start()
  await press('Dr. Sen')
  await appears('sen')
  await press('Lock')
  expect(shown(), 'on the locked tablet').toBe('nobody')
  await press('Dr. Iyer')
  expect(shown() === 'Patient of sen', 'Dr. Iyer sees the patient of Dr. Sen').toBe(false)
  await appears('iyer')
})

test('after a look at the messages, the patient is there at once', async () => {
  const asked = start()
  await press('Dr. Sen')
  await appears('sen')
  await tab('Messages')
  await tab('Next patient')
  expect(shown(), 'right after coming back').toBe('Patient of sen')
  await sleep(40)
  expect(asked, 'requests').toEqual(['sen'])
})

test('a new turn asks again', async () => {
  const asked = start()
  await press('Dr. Sen')
  await appears('sen')
  await press('Lock')
  await press('Dr. Sen')
  expect(shown()).toBe('nobody')
  await appears('sen')
  await press('Dr. Iyer')
  await appears('iyer')
  await press('Dr. Sen')
  await appears('sen')
  expect(asked).toEqual(['sen', 'sen', 'iyer', 'sen'])
}, { hidden: true })

test('an answer for the doctor before does not appear', async () => {
  start({ sen: 300, iyer: 20 })
  await press('Dr. Sen')
  await press('Dr. Iyer')
  await appears('iyer')
  await sleep(400)
  expect(shown(), 'when the answer for Dr. Sen has arrived').toBe('Patient of iyer')
}, { stage: 2 })

test('and nobody keeps it', async () => {
  const wait = { sen: 200, iyer: 500 }
  const asked = start(wait)
  await press('Dr. Sen')
  await press('Lock')
  await sleep(300)
  await press('Dr. Iyer')
  await sleep(50)
  expect(shown()).toBe('nobody')
  await press('Dr. Sen')
  await sleep(50)
  expect(shown()).toBe('nobody')
  await appears('sen')
  expect(asked).toEqual(['sen', 'iyer', 'sen'])
  await sleep(500)
  expect(shown()).toBe('Patient of sen')
}, { stage: 2, hidden: true })
