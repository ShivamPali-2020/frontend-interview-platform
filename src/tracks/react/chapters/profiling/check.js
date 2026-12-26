/** Counts the formatters that are made while something happens. */
async function formatters(work) {
  const real = { NumberFormat: Intl.NumberFormat, DateTimeFormat: Intl.DateTimeFormat }
  let made = 0
  const count = (Real) => new Proxy(Real, {
    construct: (target, args) => { made++; return new target(...args) },
    apply: (target, self, args) => { made++; return target(...args) },
  })
  const texts = [[Number.prototype, 'toLocaleString'], [Date.prototype, 'toLocaleString'], [Date.prototype, 'toLocaleTimeString'], [Date.prototype, 'toLocaleDateString']]
    .map(([owner, name]) => [owner, name, owner[name]])
  try {
    for (const name in real) Intl[name] = count(real[name])
    for (const [owner, name, fn] of texts) owner[name] = function (...args) { made++; return fn.apply(this, args) }
    await work()
  } finally {
    Object.assign(Intl, real)
    for (const [owner, name, fn] of texts) owner[name] = fn
  }
  return made
}

const rows = () => screen.getAllByRole('listitem').map((row) => row.textContent.replace(/\s+/g, ' '))

test('showing and searching a thousand orders does not repeat the slow work', async () => {
  const made = await formatters(async () => {
    mount()
    await user.type(screen.getByLabelText('Search a dish'), 'cu')
  })
  expect(rows().length, 'orders that were found').toBe(200)
  expect(made, 'how often the slow work was done').toBeAtMost(10)
})

test('every row says the same as before', () => {
  mount()
  expect(rows().length, 'rows').toBe(1000)
  // Safari writes "AM".
  expect(rows()[0].replace('AM', 'am'), 'the first row').toBe('Rajma chawal for Asha9:00 am₹120')
  expect(rows()[999].replace('AM', 'am'), 'the last row').toBe('Vada pav for Joseph11:29 am₹60')
  expect(screen.getByText(/lunches for/).textContent, 'the summary').toBe('1000 lunches for 7 people, ₹1,14,000')
})
