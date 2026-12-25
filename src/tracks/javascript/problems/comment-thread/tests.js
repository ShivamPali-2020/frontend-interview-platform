const comment = (id, parentId = null, extra = {}) => ({ id, parentId, text: `text ${id}`, ...extra })
const shape = (nodes) => nodes.map((n) => (n.replies.length ? [n.id, shape(n.replies)] : n.id))

test('nests replies under their parents', () => {
  const thread = buildThread([comment('a'), comment('b', 'a'), comment('c', 'b'), comment('d')])
  expect(shape(thread), 'thread').toEqual([['a', [['b', ['c']]]], 'd'])
  expect(thread[0].replies[0].text, 'reply text').toBe('text b')
})

test('keeps input order between siblings', () => {
  expect(shape(buildThread([comment('a'), comment('z', 'a'), comment('b', 'a')])), 'thread').toEqual([['a', ['z', 'b']]])
})

test('accepts replies before their parents', () => {
  expect(shape(buildThread([comment('b', 'a'), comment('c', 'b'), comment('a')])), 'thread').toEqual([['a', [['b', ['c']]]]])
})

test('leaves the input alone', () => {
  const input = [comment('a'), comment('b', 'a')]
  const copy = input.map((c) => ({ ...c }))
  const thread = buildThread(input)
  expect(input).toEqual(copy)
  expect(thread[0] === input[0]).toBe(false)
  expect(buildThread([])).toEqual([])
}, { hidden: true })

test('large lists and unusual ids', () => {
  const list = Array.from({ length: 20000 }, (_, i) => comment(`c${i}`, i ? `c${Math.floor((i - 1) / 3)}` : null)).reverse()
  const start = performance.now()
  const thread = buildThread(list)
  expect(performance.now() - start).toBeAtMost(600)
  expect(thread.length).toBe(1)
  expect(shape(buildThread([comment('constructor'), comment('x', 'constructor')]))).toEqual([['constructor', ['x']]])
}, { hidden: true })

test('replies without a parent become orphans', () => {
  const thread = buildThread([comment('a'), comment('b', 'missing')])
  expect(shape(thread), 'thread').toEqual(['a', 'b'])
  expect(thread[1].orphan, 'orphan').toBe(true)
}, { stage: 2 })

test('deleted comments stay only while they hold a conversation', () => {
  const thread = buildThread([
    comment('a', null, { deleted: true }), comment('b', 'a'),
    comment('c', null, { deleted: true }), comment('d', 'c', { deleted: true }),
  ])
  expect(shape(thread), 'thread').toEqual([['a', ['b']]])
  expect(thread[0].text, 'deleted text').toBe(null)
}, { stage: 2 })

test('counts the comments below', () => {
  const [a] = buildThread([comment('a'), comment('b', 'a', { deleted: true }), comment('c', 'b'), comment('d', 'a')])
  expect(a.total, 'total for a').toBe(2)
  expect(a.replies[0].total, 'total for b').toBe(1)
}, { stage: 2 })

test('normal comments are not marked, and originals keep their text', () => {
  const input = [comment('a', null, { deleted: true }), comment('b', 'a')]
  const [a] = buildThread(input)
  expect(input[0].text).toBe('text a')
  expect(!a.orphan && !a.replies[0].orphan).toBe(true)
  expect(a.replies[0].total).toBe(0)
}, { stage: 2, hidden: true })

test('very deep chains', () => {
  const chain = Array.from({ length: 10000 }, (_, i) => comment(`c${i}`, i ? `c${i - 1}` : null))
  expect(buildThread(chain)[0].total).toBe(9999)
  expect(buildThread(chain.map((c) => ({ ...c, deleted: true }))).length).toBe(0)
}, { stage: 2, hidden: true })
