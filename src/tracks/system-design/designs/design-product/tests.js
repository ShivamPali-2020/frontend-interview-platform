const DATA = { product: { name: 'Green sari', price: 12500 }, delivery: { days: 4 }, offers: ['Ten percent off'], reviews: ['So soft', 'A bit long'] }
const PARTS = ['Product', 'Delivery', 'Offers', 'Reviews']

/** Every question stays open until the check answers it. */
function start(more = {}) {
  const asked = []
  const open = {}
  const ask = (name) => () => {
    asked.push(name)
    return new Promise((resolve, reject) => { open[name] = { ok: () => resolve(DATA[name]), fail: () => reject(new Error('down')) } })
  }
  mount({ 'api.ts': { getProduct: ask('product'), getDelivery: ask('delivery'), getOffers: ask('offers'), getReviews: ask('reviews'), ...more } })
  return { asked, open }
}
const part = (name) => screen.getByRole('region', { name })
const says = (name, words) => expect(part(name).textContent.includes(words), `“${words}” in ${name}`).toBe(true)
const waits = (name) => part(name).getAttribute('aria-busy') === 'true'
const settle = () => sleep(40)

test('the important questions leave at the same time', async () => {
  const { asked } = start()
  await settle()
  expect([...asked].sort(), 'questions').toEqual(['delivery', 'offers', 'product'])
  const regions = screen.getAllByRole('region').map((region) => region.getAttribute('aria-label'))
  expect(regions, 'the regions').toEqual(PARTS)
  expect(PARTS.filter(waits), 'regions that wait').toEqual(PARTS)
})

test('every part appears as soon as its answer is there', async () => {
  const { open } = start()
  await settle()
  open.offers.ok()
  await waitFor(() => says('Offers', 'Ten percent off'))
  expect(PARTS.filter(waits), 'regions that wait').toEqual(['Product', 'Delivery', 'Reviews'])
  open.product.ok()
  await waitFor(() => expect(within(part('Product')).getByRole('heading').textContent, 'the name').toBe('Green sari'))
  says('Product', '₹12,500')
  open.delivery.ok()
  await waitFor(() => says('Delivery', 'Arrives in 4 days'))
  expect(PARTS.filter(waits), 'regions that wait').toEqual(['Reviews'])
})

test('the reviews wait until the others are done', async () => {
  const { asked, open } = start()
  await settle()
  open.product.ok()
  open.delivery.ok()
  await settle()
  expect(asked.includes('reviews'), 'the reviews were asked before the offers were there').toBe(false)
  open.offers.ok()
  await waitFor(() => expect(asked.includes('reviews'), 'the reviews were asked').toBe(true))
  open.reviews.ok()
  await waitFor(() => expect(within(part('Reviews')).getAllByRole('listitem').length, 'reviews').toBe(2))
})

test('a part that fails keeps its trouble to itself', async () => {
  const { asked, open } = start()
  await settle()
  open.product.ok()
  open.delivery.fail()
  await waitFor(() => expect(within(part('Delivery')).getByRole('alert').textContent.includes('Not available'), 'an alert “Not available”').toBe(true))
  says('Product', 'Green sari')
  fireEvent.click(within(part('Delivery')).getByRole('button', { name: 'Try again' }))
  await waitFor(() => expect(asked.filter((name) => name === 'delivery').length, 'questions for the delivery').toBe(2))
  open.delivery.ok()
  await waitFor(() => says('Delivery', 'Arrives in 4 days'))
  expect(within(part('Delivery')).queryByRole('alert'), 'the alert').toBe(null)
})

test('the button waits for the product, and for nothing else', async () => {
  const { open } = start()
  await settle()
  const button = screen.getByRole('button', { name: 'Add to cart' })
  expect(button.disabled, 'disabled without a product').toBe(true)
  open.delivery.fail()
  open.product.ok()
  await waitFor(() => expect(screen.getByRole('button', { name: 'Add to cart' }).disabled, 'disabled with a product').toBe(false))
}, { hidden: true })

test('the reviews also come if another part has failed', async () => {
  const { asked, open } = start()
  await settle()
  open.product.ok()
  open.offers.ok()
  open.delivery.fail()
  await waitFor(() => expect(asked.includes('reviews'), 'the reviews were asked').toBe(true))
}, { hidden: true })

test('trying again waits like the first time, and leaves the reviews alone', async () => {
  const { asked, open } = start()
  await settle()
  open.product.ok()
  open.offers.ok()
  open.delivery.fail()
  await waitFor(() => expect(asked.length, 'questions').toBe(4))
  const late = open.reviews
  fireEvent.click(within(part('Delivery')).getByRole('button', { name: 'Try again' }))
  await settle()
  expect(waits('Delivery'), 'Delivery waits').toBe(true)
  expect(within(part('Delivery')).queryByRole('alert'), 'the alert while it waits').toBe(null)
  late.ok()
  await waitFor(() => expect(within(part('Reviews')).queryAllByRole('listitem').length, 'reviews').toBe(2))
  open.delivery.ok()
  await waitFor(() => says('Delivery', 'Arrives in 4 days'))
  expect([...asked].sort(), 'questions').toEqual(['delivery', 'delivery', 'offers', 'product', 'reviews'])
}, { hidden: true })

test('an offer that is late does not exist', async () => {
  const { asked, open } = start({ OFFER_BUDGET: 150 })
  await settle()
  expect(waits('Offers'), 'Offers waits').toBe(true)
  open.product.ok()
  open.delivery.ok()
  await waitFor(() => says('Offers', 'No offers right now'))
  expect(waits('Offers'), 'Offers still waits').toBe(false)
  open.offers.ok()
  await settle()
  says('Offers', 'No offers right now')
  expect(asked.includes('reviews'), 'the reviews were asked').toBe(true)
}, { stage: 2 })

test('nobody is alarmed because of an offer', async () => {
  const { open } = start({ OFFER_BUDGET: 2000 })
  await settle()
  open.offers.fail()
  await waitFor(() => says('Offers', 'No offers right now'))
  expect(screen.queryByRole('alert'), 'an alert').toBe(null)
  expect(screen.queryByRole('button', { name: 'Try again' }), 'Try again').toBe(null)
}, { stage: 2 })

test('an offer on time stays', async () => {
  const { open } = start({ OFFER_BUDGET: 200 })
  await settle()
  open.offers.ok()
  await sleep(350)
  says('Offers', 'Ten percent off')
}, { stage: 2, hidden: true })

test('only the offers have a budget', async () => {
  const { open } = start({ OFFER_BUDGET: 100 })
  await sleep(250)
  expect(PARTS.filter(waits), 'regions that wait').toEqual(['Product', 'Delivery', 'Reviews'])
  open.product.ok()
  await waitFor(() => says('Product', 'Green sari'))
  open.delivery.fail()
  await waitFor(() => expect(!!within(part('Delivery')).getByRole('button', { name: 'Try again' }), 'Try again').toBe(true))
}, { stage: 2, hidden: true })
