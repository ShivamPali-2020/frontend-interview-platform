test('undo and redo walk through every step', () => {
  const h = createHistory('a')
  h.set('b'); h.set('c')
  h.undo()
  expect(h.value, 'after one undo').toBe('b')
  h.undo()
  expect(h.value, 'after two undos').toBe('a')
  h.redo(); h.redo()
  expect(h.value, 'after two redos').toBe('c')
})

test('reports what is possible', () => {
  const h = createHistory(0)
  expect([h.canUndo, h.canRedo], 'at the start').toEqual([false, false])
  h.set(1)
  expect([h.canUndo, h.canRedo], 'after a change').toEqual([true, false])
  h.undo()
  expect([h.canUndo, h.canRedo], 'after an undo').toEqual([false, true])
})

test('a new change forgets redo', () => {
  const h = createHistory('a')
  h.set('b'); h.undo(); h.set('c'); h.redo()
  expect(h.value).toBe('c')
  expect(h.canRedo, 'canRedo').toBe(false)
})

test('extra undos, identical values and empty values', () => {
  const h = createHistory(undefined)
  h.undo(); h.redo()
  expect(h.value).toBe(undefined)
  h.set(null); h.set(NaN); h.undo(); h.undo(); h.undo()
  expect(h.value).toBe(undefined)
  h.set(undefined)
  expect(h.canRedo).toBe(true)
  h.redo(); h.redo()
  h.set(NaN); h.undo()
  expect(h.value).toBe(null)
}, { hidden: true })

test('limit forgets the oldest steps', () => {
  const h = createHistory(0, { limit: 2 })
  h.set(1); h.set(2); h.set(3)
  h.undo(); h.undo(); h.undo()
  expect(h.value, 'oldest reachable value').toBe(1)
}, { stage: 2 })

test('a group is one step', () => {
  const h = createHistory(0)
  expect(h.group(() => { h.set(1); h.set(2); return 'moved' }), 'returned value').toBe('moved')
  expect(h.value).toBe(2)
  h.undo()
  expect(h.value, 'after undo').toBe(0)
  expect(h.canUndo, 'canUndo').toBe(false)
}, { stage: 2 })

test('a failed group changes nothing', () => {
  const h = createHistory('poster')
  let caught
  try { h.group(() => { h.set('half'); throw 'template broken' }) } catch (error) { caught = error }
  expect(caught, 'thrown error').toBe('template broken')
  expect(h.value).toBe('poster')
  expect(h.canUndo, 'canUndo').toBe(false)
}, { stage: 2 })

test('nested groups, including a failure inside', () => {
  const h = createHistory(0)
  h.group(() => { h.set(1); h.group(() => h.set(2)); h.set(3) })
  h.undo()
  expect(h.value).toBe(0)
  h.redo()
  expect(h.value).toBe(3)
  try { h.group(() => { h.set(4); h.group(() => { h.set(5); throw 'x' }) }) } catch {}
  expect(h.value).toBe(3)
  h.set(6); h.undo()
  expect(h.value).toBe(3)
}, { stage: 2, hidden: true })

test('groups protect redo and ignore undo inside', () => {
  const h = createHistory(0)
  h.set(1); h.undo()
  h.group(() => { h.set(9); h.set(0) })
  expect(h.canRedo).toBe(true)
  try { h.group(() => { h.set(9); throw 'x' }) } catch {}
  expect(h.canRedo).toBe(true)
  h.redo()
  h.group(() => { h.undo(); h.set(2); h.undo(); h.redo() })
  expect(h.value).toBe(2)
  h.undo()
  expect(h.value).toBe(1)
}, { stage: 2, hidden: true })
