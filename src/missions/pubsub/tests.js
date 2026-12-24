test('delivers the payload to every subscriber, in order', () => {
  const bus = new PubSub()
  const calls = []
  bus.subscribe('placed', (o) => calls.push(['restaurant', o.id]))
  bus.subscribe('placed', (o) => calls.push(['rider', o.id]))
  bus.publish('placed', { id: 7 })
  expect(calls, 'calls').toEqual([['restaurant', 7], ['rider', 7]])
})

test('stops delivering after unsubscribe', () => {
  const bus = new PubSub()
  let count = 0
  const stop = bus.subscribe('placed', () => count++)
  bus.publish('placed')
  stop()
  bus.publish('placed')
  expect(count, 'delivery count').toBe(1)
})

test('keeps different events apart', () => {
  const bus = new PubSub()
  const calls = []
  bus.subscribe('placed', () => calls.push('placed'))
  bus.subscribe('cancelled', () => calls.push('cancelled'))
  bus.publish('cancelled')
  expect(calls, 'calls').toEqual(['cancelled'])
})

test('duplicate handlers are independent', () => {
  const bus = new PubSub()
  let count = 0
  const handler = () => count++
  const stop = bus.subscribe('placed', handler)
  bus.subscribe('placed', handler)
  bus.publish('placed')
  expect(count).toBe(2)
  stop()
  stop()
  bus.publish('placed')
  expect(count).toBe(3)
}, { hidden: true })

test('unusual names, unknown events and separate instances', () => {
  const bus = new PubSub()
  const other = new PubSub()
  let count = 0
  bus.publish('constructor')
  bus.subscribe('constructor', () => count++)
  other.publish('constructor')
  expect(count).toBe(0)
  bus.publish('constructor')
  expect(count).toBe(1)
}, { hidden: true })

test('a broken subscriber does not stop the others', () => {
  const bus = new PubSub()
  const broken = new Error('bad coupon')
  let alerted = false
  bus.subscribe('placed', () => { throw broken })
  bus.subscribe('placed', () => { alerted = true })
  const errors = bus.publish('placed')
  expect(alerted, 'rider alerted').toBe(true)
  expect(errors, 'returned errors').toEqual([broken])
}, { stage: 2 })

test('publish returns an empty array when nothing fails', () => {
  expect(new PubSub().publish('placed'), 'returned errors').toEqual([])
}, { stage: 2 })

test('once runs a single time', () => {
  const bus = new PubSub()
  const seen = []
  bus.once('placed', (p) => seen.push(p))
  bus.publish('placed', 1)
  bus.publish('placed', 2)
  expect(seen, 'payloads').toEqual([1])
}, { stage: 2 })

test('unsubscribing during delivery', () => {
  const bus = new PubSub()
  const calls = []
  let stopSecond
  const stopFirst = bus.subscribe('placed', () => { calls.push(1); stopFirst(); stopSecond() })
  stopSecond = bus.subscribe('placed', () => calls.push(2))
  bus.subscribe('placed', () => calls.push(3))
  bus.publish('placed')
  expect(calls).toEqual([1, 2, 3])
  bus.publish('placed')
  expect(calls).toEqual([1, 2, 3, 3])
}, { stage: 2, hidden: true })

test('subscribing during delivery', () => {
  const bus = new PubSub()
  let late = 0
  const stop = bus.subscribe('placed', () => { stop(); bus.subscribe('placed', () => late++) })
  bus.publish('placed')
  expect(late).toBe(0)
  bus.publish('placed')
  expect(late).toBe(1)
}, { stage: 2, hidden: true })

test('once survives nested publishes and can be cancelled', () => {
  const bus = new PubSub()
  let count = 0
  bus.subscribe('placed', (depth) => { if (depth === 0) bus.publish('placed', 1) })
  bus.once('placed', () => { count++; if (count < 5) bus.publish('placed', 1) })
  bus.publish('placed', 0)
  expect(count).toBe(1)
  bus.once('paid', () => count++)()
  bus.publish('paid')
  expect(count).toBe(1)
}, { stage: 2, hidden: true })
