const part = (name, version, stable) => ({ name, version, stable })
const PARTS = [part('Search', '14', '13'), part('Offers', '8', '7'), part('Cart', '5', '4')]
/** Every part that somebody asks for waits until a check decides about it. */
function start({ parts = PARTS, patience = 4000 } = {}) {
  const [calls, reports] = [[], []]
  let hear
  mount({
    'teams.tsx': {
      PATIENCE: patience,
      listen(listener) { hear = listener; listener(parts); return () => {} },
      load: (name, version) => new Promise((done, fail) => {
        calls.push({ id: `${name} ${version}`, arrive: (Content = () => `${name} ${version} is here`) => done({ default: Content }), fail: () => fail(new Error('missing')) })
      }),
      report: ({ name, version, reason }) => { reports.push(`${name} ${version} is ${reason}`) },
    },
  })
  return {
    calls,
    reports,
    hear: (list) => hear(list),
    asked: (id, times = 1) => waitFor(() => {
      const found = calls.filter((call) => call.id === id)
      expect(found.length, `how often ${id} was asked for`).toBe(times)
      return found.at(-1)
    }),
  }
}
/** The same page with the real parts of the teams. */
function startReal(parts) {
  let hear
  mount({ 'teams.tsx': { PATIENCE: 4000, listen(listener) { hear = listener; listener(parts); return () => {} }, report() {} } })
  return (list) => hear(list)
}
const place = (name) => screen.getByRole('region', { name })
const shows = (name, text) => waitFor(() => expect(place(name).textContent.includes(text), `whether ${name} shows “${text}”`).toBe(true))
const names = () => screen.getAllByRole('region').map((region) => region.getAttribute('aria-label'))
const settle = () => sleep(40)
const boom = () => { throw new Error('This part is broken.') }

test('every part has its place, and nobody waits for the others', async () => {
  const shop = start()
  await waitFor(() => expect(names(), 'the places on the page').toEqual(['Search', 'Offers', 'Cart']))
  const cart = await shop.asked('Cart 5')
  await shop.asked('Offers 8')
  cart.arrive()
  await shows('Cart', 'Cart 5 is here')
  await shows('Offers', 'Loading Offers…')
})

test('if a version is missing, the stable one comes', async () => {
  const shop = start()
  ;(await shop.asked('Search 14')).arrive()
  ;(await shop.asked('Offers 8')).fail()
  ;(await shop.asked('Offers 7')).arrive()
  await shows('Offers', 'Offers 7 is here')
  await shows('Search', 'Search 14 is here')
})

test('a part that breaks takes nothing with it', async () => {
  const shop = start()
  ;(await shop.asked('Search 14')).arrive()
  await shows('Search', 'Search 14 is here')
  ;(await shop.asked('Offers 8')).arrive(boom)
  ;(await shop.asked('Offers 7')).arrive()
  await shows('Offers', 'Offers 7 is here')
  await shows('Search', 'Search 14 is here')
})

test('nobody waits for ever', async () => {
  const shop = start({ patience: 80 })
  ;(await shop.asked('Search 14')).arrive()
  ;(await shop.asked('Cart 5')).arrive()
  ;(await shop.asked('Offers 7')).arrive()
  await shows('Offers', 'Offers 7 is here')
})

test('if both versions do not work, there is a button', async () => {
  const shop = start()
  ;(await shop.asked('Offers 8')).fail()
  ;(await shop.asked('Offers 7')).arrive(boom)
  await shows('Offers', 'Offers is not available right now')
  fireEvent.click(within(place('Offers')).getByRole('button', { name: 'Try again' }))
  ;(await shop.asked('Offers 8', 2)).arrive()
  await shows('Offers', 'Offers 8 is here')
})

test('every problem is reported once, with its reason', async () => {
  const shop = start({ patience: 150 })
  ;(await shop.asked('Search 14')).arrive()
  ;(await shop.asked('Offers 8')).arrive(boom)
  ;(await shop.asked('Offers 7')).fail()
  ;(await shop.asked('Cart 4')).arrive()
  await shows('Cart', 'Cart 4 is here')
  await sleep(200)
  expect(shop.reports.toSorted(), 'the reports').toEqual(['Cart 5 is late', 'Offers 7 is missing', 'Offers 8 is broken'])
}, { hidden: true })

test('what comes too late does not count any more', async () => {
  const shop = start({ patience: 80 })
  for (const id of ['Search 14', 'Cart 5']) (await shop.asked(id)).arrive()
  ;(await shop.asked('Offers 7')).arrive()
  await shows('Offers', 'Offers 7 is here')
  shop.calls.find(({ id }) => id === 'Offers 8').arrive()
  await settle()
  await shows('Offers', 'Offers 7 is here')
  expect(shop.reports, 'the reports').toEqual(['Offers 8 is late'])
}, { hidden: true })

test('nobody tries the same version twice', async () => {
  const shop = start({ parts: [part('Help', '3', '3')] })
  ;(await shop.asked('Help 3')).fail()
  await shows('Help', 'Help is not available right now')
  await shop.asked('Help 3', 1)
}, { hidden: true })

test('a part that breaks later, after some clicks', async () => {
  // The third one never arrives.
  startReal([part('Search', '14', '13'), part('Cart', '5', '4'), part('For you', '22', '21')])
  const input = await screen.findByLabelText(/What are you looking for/)
  await user.type(input, 'lamp')
  await shows('Cart', 'Cart 5')
  for (let i = 0; i < 4; i++) await user.click(within(place('Cart')).getByRole('button', { name: 'Add one' }))
  await shows('Cart', 'Cart 4')
  expect(document.contains(input) && input.value, 'the text in the search').toBe('lamp')
}, { hidden: true })

test('“Try again” goes through both versions again', async () => {
  const shop = start()
  ;(await shop.asked('Offers 8')).fail()
  ;(await shop.asked('Offers 7')).fail()
  await shows('Offers', 'Offers is not available right now')
  fireEvent.click(within(place('Offers')).getByRole('button', { name: 'Try again' }))
  ;(await shop.asked('Offers 8', 2)).arrive(boom)
  ;(await shop.asked('Offers 7', 2)).arrive()
  await shows('Offers', 'Offers 7 is here')
}, { hidden: true })

test('somebody stops a version while the page is open', async () => {
  const shop = start()
  ;(await shop.asked('Search 14')).arrive()
  ;(await shop.asked('Offers 8')).arrive()
  await shows('Offers', 'Offers 8 is here')
  shop.hear([PARTS[0], part('Offers', '7', '7'), PARTS[2]])
  ;(await shop.asked('Offers 7')).arrive()
  await shows('Offers', 'Offers 7 is here')
  await shop.asked('Search 14', 1)
}, { stage: 2 })

test('all other parts keep what is in them', async () => {
  const hear = startReal([part('Search', '14', '13'), part('Cart', '5', '4'), part('Offers', '7', '7')])
  const input = await screen.findByLabelText(/What are you looking for/)
  await user.type(input, 'lamp')
  fireEvent.click(await within(place('Cart')).findByRole('button', { name: 'Add one' }))
  await shows('Cart', '1 things in your cart')
  hear([part('Search', '14', '12'), part('Cart', '4', '4'), part('Offers', '7', '7')])
  await shows('Cart', 'Cart 4')
  expect(document.contains(input) && input.value, 'the text in the search').toBe('lamp')
  await shows('Cart', '0 things in your cart')
}, { stage: 2, hidden: true })

test('parts come and go', async () => {
  const shop = start()
  ;(await shop.asked('Search 14')).arrive()
  await shows('Search', 'Search 14 is here')
  shop.hear([part('Help', '1', '1'), PARTS[2], PARTS[0]])
  await waitFor(() => expect(names(), 'the places on the page').toEqual(['Help', 'Cart', 'Search']))
  ;(await shop.asked('Help 1')).arrive()
  await shows('Help', 'Help 1 is here')
  await shows('Search', 'Search 14 is here')
  await shop.asked('Search 14', 1)
}, { stage: 2, hidden: true })

test('an old version that is still on its way does not count any more', async () => {
  const shop = start()
  const old = await shop.asked('Offers 8')
  shop.hear([PARTS[0], part('Offers', '9', '7'), PARTS[2]])
  const fresh = await shop.asked('Offers 9')
  old.arrive()
  await settle()
  await shows('Offers', 'Loading Offers…')
  fresh.arrive()
  await shows('Offers', 'Offers 9 is here')
  expect(shop.reports, 'the reports').toEqual([])
}, { stage: 2, hidden: true })

test('a part that was not available gets another chance with a new version', async () => {
  const shop = start()
  ;(await shop.asked('Offers 8')).fail()
  ;(await shop.asked('Offers 7')).fail()
  await shows('Offers', 'Offers is not available right now')
  shop.hear([PARTS[0], part('Offers', '9', '7'), PARTS[2]])
  ;(await shop.asked('Offers 9')).arrive()
  await shows('Offers', 'Offers 9 is here')
}, { stage: 2, hidden: true })
