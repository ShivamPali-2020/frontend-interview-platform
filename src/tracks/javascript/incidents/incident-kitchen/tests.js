/** A kitchen whose clock only moves when a check wants it to. */
function start(...ids) {
  const timers = new Set()
  const kitchen = { rung: [], orders: [], time: 0, get timers() { return timers.size } }
  kitchen.show = (...ids) => (kitchen.orders = ids.map((id) => kitchen.orders.find((order) => order.id === id) ?? { id, dish: `Dish ${id}`, table: id, at: kitchen.time }))
  kitchen.pass = (seconds) => {
    const end = kitchen.time + seconds * 1000
    for (;;) {
      let next
      for (const timer of timers) if (timer.at <= end && (!next || timer.at < next.at)) next = timer
      if (!next) break
      kitchen.time = next.at
      next.at += next.ms
      next.run()
    }
    kitchen.time = end
  }
  kitchen.show(...ids)
  mount({
    'clock.js': {
      now: () => kitchen.time,
      running: () => timers.size,
      every(ms, run) {
        const timer = { ms, run, at: kitchen.time + ms }
        timers.add(timer)
        return () => void timers.delete(timer)
      },
    },
    'kitchen.js': { REFRESH: 5000, load: () => kitchen.orders.map((order) => ({ ...order })) },
    'bell.js': { ring: (id) => void kitchen.rung.push(id) },
  })
  return kitchen
}
/** All texts of an element, with a space between them. */
function textOf(element) {
  const walker = document.createTreeWalker(element, 4)
  const texts = []
  while (walker.nextNode()) texts.push(walker.currentNode.data)
  return texts.join(' ')
}
/** Such as `Order 3 1:05`. */
const cards = () => screen.queryAllByRole('listitem').map(textOf).map((text) => `${/Order \d+/.exec(text)} ${/\d+:\d\d/.exec(text)}`)

test('counts how long an order has been waiting', () => {
  const kitchen = start(1)
  kitchen.pass(7)
  expect(cards(), 'cards').toEqual(['Order 1 0:07'])
  kitchen.show(1, 2)
  kitchen.pass(62)
  expect(cards(), 'cards').toEqual(['Order 1 1:09', 'Order 2 1:02'])
})

test('has no more timers after two minutes than after ten seconds', () => {
  const kitchen = start(1, 2, 3, 4)
  kitchen.pass(10)
  const before = kitchen.timers
  kitchen.pass(110)
  expect(kitchen.timers, 'number of timers').toBeAtMost(before)
  expect(kitchen.timers, 'number of timers').toBeAtMost(7)
})

test('also when orders come and go', () => {
  const kitchen = start(1, 2, 3, 4, 5, 6)
  for (const ids of [[3, 4], [4, 7, 8, 9], [], [10]]) {
    kitchen.show(...ids)
    kitchen.pass(16)
    expect(cards().map((card) => card.split(' ')[1])).toEqual(ids.map(String))
    expect(kitchen.timers).toBeAtMost(ids.length + 3)
  }
  kitchen.pass(3)
  expect(cards()).toEqual(['Order 10 0:19'])
}, { hidden: true })

test('rings for the first orders of the next morning', () => {
  const kitchen = start(1, 2)
  expect(kitchen.rung, 'has rung for').toEqual([1, 2])
  kitchen.show()
  kitchen.pass(10)
  kitchen.show(1)
  kitchen.pass(10)
  expect(kitchen.rung, 'has rung for').toEqual([1, 2, 1])
}, { stage: 2 })

test('rings once for an order that stays', () => {
  const kitchen = start(1)
  kitchen.pass(30)
  kitchen.show(1, 2)
  kitchen.pass(30)
  kitchen.show(2, 3)
  kitchen.pass(30)
  kitchen.show(1, 2, 3)
  kitchen.pass(10)
  expect(kitchen.rung).toEqual([1, 2, 3, 1])
}, { stage: 2, hidden: true })
