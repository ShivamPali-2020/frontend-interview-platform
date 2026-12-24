test('finds the visible rows', () => {
  const list = createVirtualizer({ count: 1000, rowHeight: 20 })
  expect(list.getWindow(50, 100)).toEqual({ start: 2, end: 8, offset: 40, totalHeight: 20000 })
})

test('rows touching the edge are not visible', () => {
  const list = createVirtualizer({ count: 1000, rowHeight: 20 })
  expect(list.getWindow(40, 100)).toEqual({ start: 2, end: 7, offset: 40, totalHeight: 20000 })
})

test('overscan stays inside the list', () => {
  const list = createVirtualizer({ count: 100, rowHeight: 10, overscan: 3 })
  expect(list.getWindow(0, 50), 'at the top').toEqual({ start: 0, end: 8, offset: 0, totalHeight: 1000 })
  expect(list.getWindow(500, 50), 'in the middle').toEqual({ start: 47, end: 58, offset: 470, totalHeight: 1000 })
})

test('scroll positions outside the list', () => {
  const list = createVirtualizer({ count: 100, rowHeight: 10 })
  expect(list.getWindow(-80, 50)).toEqual(list.getWindow(0, 50))
  expect(list.getWindow(99999, 50)).toEqual({ start: 95, end: 100, offset: 950, totalHeight: 1000 })
}, { hidden: true })

test('short and empty lists', () => {
  expect(createVirtualizer({ count: 3, rowHeight: 10 }).getWindow(5, 100)).toEqual({ start: 0, end: 3, offset: 0, totalHeight: 30 })
  expect(createVirtualizer({ count: 0, rowHeight: 10, overscan: 2 }).getWindow(0, 100)).toEqual({ start: 0, end: 0, offset: 0, totalHeight: 0 })
}, { hidden: true })

test('uses measured heights', () => {
  const list = createVirtualizer({ count: 10, rowHeight: 10 })
  list.measure(1, 50)
  expect(list.offsetOf(2), 'offset of row 2').toBe(60)
  expect(list.getWindow(30, 40), 'window').toEqual({ start: 1, end: 3, offset: 10, totalHeight: 140 })
}, { stage: 2 })

test('measuring again replaces the old height', () => {
  const list = createVirtualizer({ count: 10, rowHeight: 10 })
  list.measure(0, 50); list.measure(0, 20)
  expect(list.offsetOf(1), 'offset of row 1').toBe(20)
  expect(list.offsetOf(0), 'offset of row 0').toBe(0)
  expect(list.getWindow(0, 20).end, 'end').toBe(1)
}, { stage: 2 })

test('matches a simple calculation for many mixed heights', () => {
  const count = 137
  const heights = Array.from({ length: count }, (_, i) => 5 + ((i * 37) % 41))
  const list = createVirtualizer({ count, rowHeight: 12, overscan: 2 })
  heights.forEach((h, i) => { if (i % 3) list.measure(i, h); else heights[i] = 12 })
  const tops = heights.reduce((all, h) => [...all, all.at(-1) + h], [0])
  const total = tops.at(-1)
  for (let y = 0; y <= total - 90; y += 7) {
    const visible = heights.map((h, i) => i).filter((i) => tops[i + 1] > y && tops[i] < y + 90)
    const start = Math.max(0, visible[0] - 2)
    expect(list.getWindow(y, 90)).toEqual({ start, end: Math.min(count, visible.at(-1) + 3), offset: tops[start], totalHeight: total })
  }
}, { stage: 2, hidden: true })

test('stays fast while measuring', () => {
  const list = createVirtualizer({ count: 100000, rowHeight: 20, overscan: 5 })
  const begin = performance.now()
  for (let i = 0; i < 20000; i++) {
    list.measure(i, 30)
    list.getWindow(i * 30, 600)
  }
  expect(performance.now() - begin).toBeAtMost(800)
  expect(list.offsetOf(20000)).toBe(600000)
}, { stage: 2, hidden: true })
