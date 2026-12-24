const router = () => createRouter([
  { name: 'home', path: '/' },
  { name: 'product', path: '/products/:id' },
  { name: 'create', path: '/products/new' },
  { name: 'review', path: '/products/:id/reviews/:reviewId' },
])

test('reads parameters and query values', () => {
  expect(router().match('/products/42?tab=stock&q=a%20b')).toEqual({ name: 'product', params: { id: '42' }, query: { tab: 'stock', q: 'a b' } })
  expect(router().match('/products/7/reviews/9')).toEqual({ name: 'review', params: { id: '7', reviewId: '9' }, query: {} })
})

test('fixed segments beat parameters', () => {
  expect(router().match('/products/new')?.name).toBe('create')
})

test('returns null when nothing fits', () => {
  expect(router().match('/orders')).toBe(null)
  expect(router().match('/products')).toBe(null)
  expect(router().match('/products/1/reviews')).toBe(null)
})

test('home, trailing slashes, case and encoded slashes', () => {
  const r = router()
  expect(r.match('/')).toEqual({ name: 'home', params: {}, query: {} })
  expect(r.match('/products/new/')?.name).toBe('create')
  expect(r.match('/Products/1')).toBe(null)
  expect(r.match('/products/a%2Fb')?.params).toEqual({ id: 'a/b' })
  expect(r.match('/products/a.b')?.params).toEqual({ id: 'a.b' })
}, { hidden: true })

test('ranking is decided from the left', () => {
  const routes = [{ name: 'late', path: '/:a/edit' }, { name: 'early', path: '/shop/:b' }]
  expect(createRouter(routes).match('/shop/edit')?.name).toBe('early')
  expect(createRouter(routes.reverse()).match('/shop/edit')?.name).toBe('early')
}, { hidden: true })

const help = () => createRouter([
  { name: 'any', path: '/help/*' },
  { name: 'topic', path: '/help/:topic' },
  { name: 'contact', path: '/help/contact' },
])

test('the wildcard takes the rest, as a last resort', () => {
  expect(help().match('/help/pay/refund%20me')).toEqual({ name: 'any', params: { '*': 'pay/refund me' }, query: {} })
  expect(help().match('/help/pay')?.name).toBe('topic')
  expect(help().match('/help/contact')?.name).toBe('contact')
  expect(help().match('/help')).toBe(null)
}, { stage: 2 })

test('broken encoding does not crash', () => {
  expect(router().match('/products/%E0%A4%A')).toBe(null)
}, { stage: 2 })

test('builds addresses that can be read back', () => {
  const r = router()
  expect(r.build('product', { id: '42' })).toBe('/products/42')
  const url = r.build('product', { id: 'A/B & Co?' }, { q: 'a&b=c', tag: ['x', 'y'] })
  expect(r.match(url)).toEqual({ name: 'product', params: { id: 'A/B & Co?' }, query: { q: 'a&b=c', tag: ['x', 'y'] } })
}, { stage: 2 })

test('dead ends, fragments and question marks in queries', () => {
  const r = createRouter([{ name: 'fixed', path: '/a/b/d' }, { name: 'param', path: '/a/:x/c' }])
  expect(r.match('/a/b/c')).toEqual({ name: 'param', params: { x: 'b' }, query: {} })
  expect(router().match('/products/1?a=1&a=2&b=x?y#top?z=1')).toEqual({ name: 'product', params: { id: '1' }, query: { a: ['1', '2'], b: 'x?y' } })
  expect(router().match('/products/1#a?b=1')?.query).toEqual({})
}, { stage: 2, hidden: true })

test('build validates and handles wildcards', () => {
  const throws = (fn) => { try { fn(); return false } catch { return true } }
  const r = router()
  expect(throws(() => r.build('nowhere'))).toBe(true)
  expect(throws(() => r.build('product'))).toBe(true)
  expect(r.build('home')).toBe('/')
  const url = help().build('any', { '*': 'a b/c?#d' })
  expect(help().match(url)?.params).toEqual({ '*': 'a b/c?#d' })
}, { stage: 2, hidden: true })
