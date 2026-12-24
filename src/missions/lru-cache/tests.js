test('stores and reads values', () => {
  const c = new LruCache(2)
  c.set('a', 1)
  expect(c.get('a')).toBe(1)
  expect(c.get('b'), 'missing value').toBe(undefined)
  expect(c.size, 'size').toBe(1)
})

test('forgets the least recently used entry', () => {
  const c = new LruCache(2)
  c.set('a', 1); c.set('b', 2); c.set('c', 3)
  expect([c.has('a'), c.has('b'), c.has('c')], 'a, b, c present').toEqual([false, true, true])
})

test('reading keeps an entry alive', () => {
  const c = new LruCache(2)
  c.set('a', 1); c.set('b', 2); c.get('a'); c.set('c', 3)
  expect([c.has('a'), c.has('b')], 'a, b present').toEqual([true, false])
})

test('has does not count as use, updates do', () => {
  const c = new LruCache(2)
  c.set('a', 1); c.set('b', 2); c.has('a'); c.set('c', 3)
  expect(c.has('a')).toBe(false)
  c.set('b', 20)
  expect(c.size).toBe(2)
  c.set('d', 4)
  expect([c.get('b'), c.has('c')]).toEqual([20, false])
}, { hidden: true })

test('undefined values and object keys', () => {
  const c = new LruCache(2)
  const key = {}
  c.set(key, undefined); c.set('b', 2); c.get(key); c.set('c', 3)
  expect([c.has(key), c.has({}), c.has('b')]).toEqual([true, false, false])
}, { hidden: true })

test('stays fast when large', () => {
  const c = new LruCache(20000)
  const start = performance.now()
  // Reading from the middle and removing the oldest are what slow versions are slow at.
  for (let i = 0; i < 20000; i++) c.set(`k${i}`, i)
  for (let i = 0; i < 20000; i++) c.get(`k${(i * 7919) % 20000}`)
  for (let i = 0; i < 10000; i++) c.set(`n${i}`, i)
  expect(performance.now() - start).toBeAtMost(400)
  expect(c.size).toBe(20000)
}, { hidden: true })

test('removes enough old entries to stay within the weight', () => {
  const c = new LruCache(10, { maxWeight: 10, weigh: (v) => v })
  c.set('a', 4); c.set('b', 4)
  expect(c.set('c', 9), 'stored').toBe(true)
  expect([c.has('a'), c.has('b'), c.has('c')], 'a, b, c present').toEqual([false, false, true])
}, { stage: 2 })

test('refuses values that can never fit', () => {
  const c = new LruCache(10, { maxWeight: 10, weigh: (v) => v })
  c.set('a', 4); c.set('b', 4)
  expect(c.set('a', 11), 'stored').toBe(false)
  expect([c.has('a'), c.has('b')], 'a, b present').toEqual([false, true])
}, { stage: 2 })

test('reports every value that leaves', () => {
  const gone = []
  const c = new LruCache(2, { onEvict: (k, v) => gone.push([k, v]) })
  c.set('a', 1); c.set('a', 2); c.set('b', 3); c.set('c', 4)
  expect(c.delete('b'), 'delete result').toBe(true)
  expect(c.delete('b'), 'second delete result').toBe(false)
  expect(gone, 'evicted').toEqual([['a', 1], ['a', 2], ['b', 3]])
}, { stage: 2 })

test('setting the same value again is use', () => {
  const gone = []
  const c = new LruCache(2, { onEvict: (k) => gone.push(k) })
  const photo = {}
  c.set('a', photo); c.set('b', 2); c.set('a', photo)
  expect(gone).toEqual([])
  c.set('c', 3)
  expect(gone).toEqual(['b'])
}, { stage: 2, hidden: true })

test('weights are released, and the callback sees a clean cache', () => {
  const seen = []
  const c = new LruCache(10, { maxWeight: 10, weigh: (v) => v, onEvict: (k) => seen.push([k, c.has(k)]) })
  c.set('a', 8); c.set('a', 2); c.set('b', 8)
  expect([c.has('a'), c.has('b')]).toEqual([true, true])
  c.delete('b'); c.set('c', 8)
  expect(c.has('a')).toBe(true)
  c.set('a', 50)
  expect(seen).toEqual([['a', false], ['b', false], ['a', false]])
}, { stage: 2, hidden: true })
