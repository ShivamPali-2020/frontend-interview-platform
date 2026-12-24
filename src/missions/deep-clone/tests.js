test('copies nested objects and arrays', () => {
  const template = { title: 'Survey', questions: [{ text: 'Name?' }] }
  const copy = deepClone(template)
  expect(copy, 'copy').toEqual({ title: 'Survey', questions: [{ text: 'Name?' }] })
  copy.questions[0].text = 'Age?'
  copy.questions.push(1)
  expect(template, 'original').toEqual({ title: 'Survey', questions: [{ text: 'Name?' }] })
})

test('returns primitives as they are', () => {
  const values = [1, 'a', true, null, undefined]
  expect(values.map((v) => deepClone(v))).toEqual(values)
})

test('copies dates', () => {
  const date = new Date(0)
  const copy = deepClone({ date }).date
  expect(copy instanceof Date, 'is a Date').toBe(true)
  expect(copy === date, 'is the same object').toBe(false)
  expect(copy.getTime()).toBe(0)
})

test('undefined keys, functions and frozen originals', () => {
  const fn = () => {}
  const original = Object.freeze({ a: undefined, fn, list: Object.freeze([null, [undefined]]) })
  const copy = deepClone(original)
  expect(Object.keys(copy)).toEqual(['a', 'fn', 'list'])
  expect(copy.fn === fn).toBe(true)
  expect(copy.list).toEqual([null, [undefined]])
  expect(Array.isArray(copy.list) && copy.list !== original.list).toBe(true)
}, { hidden: true })

test('circular references point into the copy', () => {
  const form = { title: 'Survey' }
  form.self = form
  form.questions = [{ form }]
  const copy = deepClone(form)
  expect(copy !== form && copy.self === copy, 'self reference is the copy').toBe(true)
  expect(copy.questions[0].form === copy, 'nested reference is the copy').toBe(true)
}, { stage: 2 })

test('shared objects stay shared', () => {
  const style = { color: 'red' }
  const copy = deepClone({ a: style, b: style })
  expect(copy.a === copy.b, 'a and b are one object').toBe(true)
  expect(copy.a === style, 'is the original').toBe(false)
}, { stage: 2 })

test('copies maps, sets and class instances', () => {
  class Question { constructor() { this.tags = ['x'] } first() { return this.tags[0] } }
  const original = { q: new Question(), map: new Map([['k', { n: 1 }]]), set: new Set([1]) }
  const copy = deepClone(original)
  expect(copy.q instanceof Question && copy.q.first(), 'method result').toBe('x')
  copy.map.get('k').n = 2
  copy.set.add(2)
  expect(original.map.get('k').n, 'original map value').toBe(1)
  expect(original.set.size, 'original set size').toBe(1)
}, { stage: 2 })

test('object keys in maps, circles through collections, patterns and symbols', () => {
  const key = { id: 1 }
  const tag = Symbol('tag')
  const original = { key, map: new Map([[key, 'v']]), set: new Set(), re: /a+/gi, [tag]: { n: 1 } }
  original.set.add(original)
  const copy = deepClone(original)
  expect(copy.map.get(copy.key)).toBe('v')
  expect(copy.map.has(key)).toBe(false)
  expect(copy.set.has(copy) && copy.set.size).toBe(1)
  expect(copy.re instanceof RegExp && copy.re !== original.re && String(copy.re)).toBe('/a+/gi')
  expect(copy[tag].n === 1 && copy[tag] !== original[tag]).toBe(true)
}, { stage: 2, hidden: true })

test('__proto__ is ordinary data', () => {
  const copy = deepClone(JSON.parse('{"__proto__": {"admin": true}, "a": 1}'))
  expect(copy.admin).toBe(undefined)
  expect(Object.keys(copy)).toEqual(['__proto__', 'a'])
  expect(Object.getPrototypeOf(copy) === Object.prototype).toBe(true)
  expect(Object.getPrototypeOf(deepClone(Object.create(null)))).toBe(null)
}, { stage: 2, hidden: true })
