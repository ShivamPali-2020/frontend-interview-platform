function describe(...extra) { return [this?.name, ...extra] }

test('call sets this and passes arguments', () => {
  expect(call(describe, { name: 'Copy' }, 1, 2), 'result').toEqual(['Copy', 1, 2])
})

test('bind keeps the context and preset arguments', () => {
  const bound = bind(describe, { name: 'Draft' }, 'a')
  expect(bound('b'), 'result').toEqual(['Draft', 'a', 'b'])
  expect({ name: 'Other', bound }.bound(), 'as a method of another object').toEqual(['Draft', 'a'])
})

test('works without a context', () => {
  expect(call(describe, null, 1)).toEqual([undefined, 1])
  expect(bind(describe)(2)).toEqual([undefined, 2])
})

test('leaves the context untouched', () => {
  const context = { fn: 'mine', name: 'x' }
  call(function () { this.name = 'y' }, context)
  let caught
  try { call(() => { throw 'broken' }, context) } catch (error) { caught = error }
  expect(caught).toBe('broken')
  expect(context).toEqual({ fn: 'mine', name: 'y' })
  expect(Object.getOwnPropertySymbols(context).length).toBe(0)
}, { hidden: true })

test('presets are not shared between calls, and binding twice keeps the first context', () => {
  const bound = bind(describe, { name: 'a' }, 1)
  bound(2)
  expect(bound(3)).toEqual(['a', 1, 3])
  expect(bind(bound, { name: 'b' }, 4)()).toEqual(['a', 1, 4])
}, { hidden: true })

function Point(x, y) { this.x = x; this.y = y }
Point.prototype.sum = function () { return this.x + this.y }

test('construct creates a linked instance', () => {
  const point = construct(Point, 1, 2)
  expect(point.sum(), 'method result').toBe(3)
  expect(Object.getPrototypeOf(point) === Point.prototype, 'inherits from Point.prototype').toBe(true)
}, { stage: 2 })

test('instanceOf walks the prototype chain', () => {
  function Base() {}
  function Child() {}
  Child.prototype = Object.create(Base.prototype)
  const child = construct(Child)
  expect([instanceOf(child, Child), instanceOf(child, Base), instanceOf(child, Point)]).toEqual([true, true, false])
  expect(instanceOf('text', String), 'primitive').toBe(false)
}, { stage: 2 })

test('new works on bound constructors', () => {
  const context = {}
  const Bound = bind(Point, context, 5)
  const point = new Bound(6)
  expect(point.sum(), 'method result').toBe(11)
  expect(instanceOf(point, Point), 'instance of Point').toBe(true)
  expect(Object.keys(context), 'keys added to the context').toEqual([])
}, { stage: 2 })

test('returned objects and functions win, other values do not', () => {
  const own = {}
  const fn = () => {}
  expect(construct(function () { return own }) === own).toBe(true)
  expect(construct(function () { return fn }) === fn).toBe(true)
  for (const value of [null, 5, 'x']) expect(construct(function () { this.a = 1; return value }).a).toBe(1)
}, { stage: 2, hidden: true })

test('unusual prototypes', () => {
  function Odd() {}
  Odd.prototype = 5
  expect(Object.getPrototypeOf(construct(Odd)) === Object.prototype).toBe(true)
  expect(instanceOf(null, Point)).toBe(false)
  expect(instanceOf(Object.create(null), Object)).toBe(false)
  expect(instanceOf(Point, Function)).toBe(true)
}, { stage: 2, hidden: true })
