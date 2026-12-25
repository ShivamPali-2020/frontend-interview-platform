const data = () => [
  { id: 'a', name: 'Oak desk', category: 'Furniture', price: 300 },
  { id: 'b', name: 'Desk lamp', category: 'Lighting', price: 45 },
  { id: 'c', name: 'Mug', category: 'Kitchen', price: 14 },
  { id: 'd', name: 'Paper lamp', category: 'Lighting', price: 29 },
]
function start({ address = '', products = data() } = {}) {
  history.replaceState(null, '', location.pathname + address)
  mount({ 'data.ts': { products } })
  return products
}
const names = () => screen.queryAllByRole('button', { name: /^Save / }).map((b) => b.getAttribute('aria-label')?.slice(5) ?? b.textContent)
const choose = (label, option) => user.selectOptions(screen.getByLabelText(label), option)
const save = (name) => screen.getByRole('button', { name: `Save ${name}` })

test('searches without caring about case or spaces', async () => {
  start()
  await user.type(screen.getByLabelText('Search'), ' DESK ')
  await waitFor(() => expect(names(), 'products').toEqual(['Oak desk', 'Desk lamp']))
  screen.getByText('2 products')
  await user.clear(screen.getByLabelText('Search'))
  await waitFor(() => expect(names().length, 'products after clearing').toBe(4))
})

test('combines search, category and sorting', async () => {
  start()
  await choose('Category', 'Lighting')
  await choose('Sort by', 'Price: low to high')
  expect(names(), 'products').toEqual(['Paper lamp', 'Desk lamp'])
  await user.type(screen.getByLabelText('Search'), 'desk')
  expect(names(), 'products').toEqual(['Desk lamp'])
  screen.getByText('1 product')
})

test('Featured restores the original order', async () => {
  start()
  await choose('Sort by', 'Price: high to low')
  expect(names()[0], 'first product').toBe('Oak desk')
  await choose('Sort by', 'Price: low to high')
  expect(names()[0], 'first product').toBe('Mug')
  await choose('Sort by', 'Featured')
  expect(names(), 'products').toEqual(['Oak desk', 'Desk lamp', 'Mug', 'Paper lamp'])
})

test('saves belong to the product', async () => {
  start()
  await user.click(save('Mug'))
  await choose('Sort by', 'Price: low to high')
  expect(screen.getAllByRole('button', { pressed: true }).map((b) => b.getAttribute('aria-label')), 'saved').toEqual(['Save Mug'])
})

test('clears filters when nothing matches', async () => {
  start()
  await choose('Category', 'Kitchen')
  await user.type(screen.getByLabelText('Search'), 'zzz')
  await screen.findByText('No products match')
  await user.click(screen.getByRole('button', { name: 'Clear filters' }))
  expect(names().length, 'products').toBe(4)
  expect(screen.getByLabelText('Search').value, 'search').toBe('')
})

test('hidden products stay saved, and the data is not touched', async () => {
  const products = start()
  await user.click(save('Oak desk'))
  await choose('Category', 'Kitchen')
  await choose('Sort by', 'Price: high to low')
  await choose('Category', 'All')
  expect(save('Oak desk').getAttribute('aria-pressed')).toBe('true')
  await user.click(save('Oak desk'))
  expect(screen.queryAllByRole('button', { pressed: true }).length).toBe(0)
  expect(products).toEqual(data())
}, { hidden: true })

test('categories come from the data', async () => {
  start({ products: [...data(), { id: 'e', name: 'Rug', category: 'Bedroom', price: 90 }] })
  expect([...screen.getByLabelText('Category').options].map((o) => o.text)).toEqual(['All', 'Bedroom', 'Furniture', 'Kitchen', 'Lighting'])
}, { hidden: true })

test('writes the filters to the address', async () => {
  start()
  await user.type(screen.getByLabelText('Search'), 'lamp')
  await choose('Category', 'Lighting')
  await choose('Sort by', 'Price: low to high')
  const query = Object.fromEntries(new URLSearchParams(location.search))
  expect(query, 'address').toEqual({ q: 'lamp', category: 'Lighting', sort: 'price-asc' })
  await choose('Category', 'All')
  expect(new URLSearchParams(location.search).has('category'), 'category in the address').toBe(false)
}, { stage: 2 })

test('opens with the filters from the address', async () => {
  start({ address: '?q=lamp&sort=price-asc' })
  expect(names(), 'products').toEqual(['Paper lamp', 'Desk lamp'])
  expect(screen.getByLabelText('Search').value, 'search').toBe('lamp')
}, { stage: 2 })

test('shows only saved products', async () => {
  start()
  await user.click(save('Mug'))
  await user.click(save('Desk lamp'))
  await user.click(screen.getByLabelText('Only saved'))
  expect(names(), 'products').toEqual(['Desk lamp', 'Mug'])
  await choose('Category', 'Kitchen')
  expect(names(), 'products').toEqual(['Mug'])
}, { stage: 2 })

test('ignores unknown values and keeps foreign ones', async () => {
  start({ address: '?ref=mail&category=Cars&sort=toString' })
  expect(names()).toEqual(['Oak desk', 'Desk lamp', 'Mug', 'Paper lamp'])
  await choose('Sort by', 'Price: high to low')
  expect(new URLSearchParams(location.search).get('ref')).toBe('mail')
  await user.click(screen.getByLabelText('Only saved'))
  await user.click(await screen.findByRole('button', { name: 'Clear filters' }))
  expect(names().length).toBe(4)
  await choose('Sort by', 'Featured')
  expect(location.search).toBe('?ref=mail')
}, { stage: 2, hidden: true })
