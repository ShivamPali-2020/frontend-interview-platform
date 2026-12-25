const counter = (state, action) => {
  if (action.type === 'add') return { ...state, n: state.n + 1 }
  if (action.type === 'name') return { ...state, name: action.name }
  if (action.type === 'boom') throw 'boom'
  return state
}
const create = (...rest) => createStore(counter, { n: 0, name: '' }, ...rest)

test('dispatch updates the state and returns the action', () => {
  const store = create()
  const action = { type: 'add' }
  expect(store.dispatch(action) === action, 'returned the action').toBe(true)
  expect(store.getState(), 'state').toEqual({ n: 1, name: '' })
})

test('listeners receive the new and previous state', () => {
  const store = create()
  const seen = []
  const stop = store.subscribe((s, p) => seen.push([p.n, s.n, store.getState().n]))
  store.dispatch({ type: 'add' })
  stop()
  store.dispatch({ type: 'add' })
  expect(seen, 'previous, new, getState').toEqual([[0, 1, 1]])
})

test('stays quiet when nothing changed', () => {
  const store = create()
  let calls = 0
  store.subscribe(() => calls++)
  store.dispatch({ type: 'unknown' })
  expect(calls, 'listener calls').toBe(0)
})

test('reducer errors, listener order and duplicate listeners', () => {
  const store = create()
  const seen = []
  const listener = () => seen.push('a')
  const stop = store.subscribe(listener)
  store.subscribe(listener)
  store.subscribe(() => seen.push('b'))
  let caught
  try { store.dispatch({ type: 'boom' }) } catch (error) { caught = error }
  expect(caught).toBe('boom')
  expect(store.getState().n).toBe(0)
  stop()
  store.dispatch({ type: 'add' })
  expect(seen).toEqual(['a', 'b'])
}, { hidden: true })

test('selectors limit who is told', () => {
  const store = create()
  const seen = []
  store.subscribe((n, previous) => seen.push([previous, n]), (s) => s.n)
  store.dispatch({ type: 'name', name: 'Asha' })
  store.dispatch({ type: 'add' })
  expect(seen, 'calls').toEqual([[0, 1]])
}, { stage: 2 })

test('middleware wraps dispatch, first one outermost', () => {
  const seen = []
  const log = (id) => () => (next) => (action) => { seen.push(`${id} in`); const r = next(action); seen.push(`${id} out`); return r }
  const store = create([log('a'), log('b'), () => (next) => (action) => { next(action); return 'result' }])
  expect(store.dispatch({ type: 'add' }), 'dispatch result').toBe('result')
  expect(seen, 'order').toEqual(['a in', 'b in', 'b out', 'a out'])
}, { stage: 2 })

test('a reducer cannot dispatch', () => {
  let store
  store = createStore((s, a) => { if (a.type === 'bad') store.dispatch({ type: 'add' }); return a.type === 'add' ? s + 1 : s }, 0)
  let threw = false
  try { store.dispatch({ type: 'bad' }) } catch { threw = true }
  expect(threw, 'threw').toBe(true)
  store.dispatch({ type: 'add' })
  expect(store.getState(), 'state afterwards').toBe(1)
}, { stage: 2 })

test('nested dispatches never deliver old news', () => {
  const store = create()
  const seen = []
  store.subscribe((s) => { if (s.n === 1) store.dispatch({ type: 'add' }) })
  store.subscribe((s, p) => seen.push([p.n, s.n]))
  store.dispatch({ type: 'add' })
  expect(seen).toEqual([[0, 2]])
}, { stage: 2, hidden: true })

test('custom equality', () => {
  const store = create()
  let calls = 0
  store.subscribe(() => calls++, (s) => [s.n], (a, b) => a[0] === b[0])
  store.dispatch({ type: 'name', name: 'x' })
  expect(calls).toBe(0)
  store.dispatch({ type: 'add' })
  expect(calls).toBe(1)
}, { stage: 2, hidden: true })

test('middleware dispatch uses the whole chain', () => {
  const types = []
  const log = () => (next) => (action) => { types.push(action.type); return next(action) }
  const thunk = (api) => (next) => (action) => (typeof action === 'function' ? action(api) : next(action))
  const store = create([log, thunk])
  store.dispatch(({ dispatch, getState }) => { dispatch({ type: 'add' }); types.push(getState().n) })
  expect(types).toEqual([undefined, 'add', 1])
}, { stage: 2, hidden: true })
