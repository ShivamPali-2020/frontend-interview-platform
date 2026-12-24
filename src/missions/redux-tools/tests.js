const count = (n = 0, action) => (action.type === 'add' ? n + action.by : n)
const names = (list = ['Asha'], action) => (action.type === 'join' ? [...list, action.name] : list)

test('each reducer handles its own part', () => {
  const root = combineReducers({ count, names })
  const first = root(undefined, { type: 'start' })
  expect(first, 'initial state').toEqual({ count: 0, names: ['Asha'] })
  const second = root(first, { type: 'add', by: 2 })
  expect(second, 'after add').toEqual({ count: 2, names: ['Asha'] })
  expect(second.names === first.names, 'names is the same array').toBe(true)
})

test('returns the same state when nothing changed', () => {
  const root = combineReducers({ count, names })
  const state = root(undefined, { type: 'start' })
  expect(root(state, { type: 'other' }) === state, 'same object').toBe(true)
})

test('names the reducer that returned undefined', async () => {
  const root = combineReducers({ count, broken: () => undefined })
  const error = await rejection((async () => root(undefined, { type: 'start' }))())
  expect(String(error.message).includes('broken'), 'message contains "broken"').toBe(true)
})

test('selectors calculate only when an input changed', () => {
  let runs = 0
  const open = createSelector((s) => s.tickets, (s, owner) => owner, (tickets, owner) => { runs++; return tickets.filter((t) => t.owner === owner) })
  const tickets = [{ owner: 'a' }, { owner: 'b' }]
  const first = open({ tickets, typed: 'x' }, 'a')
  expect(first, 'result').toEqual([{ owner: 'a' }])
  expect(open({ tickets, typed: 'xy' }, 'a') === first, 'same result').toBe(true)
  expect(runs, 'runs').toBe(1)
  open({ tickets }, 'b')
  expect(runs, 'runs after another owner').toBe(2)
})

test('combined reducers nest, and NaN is not a change', () => {
  const root = combineReducers({ a: combineReducers({ count }), b: () => NaN })
  const state = root(undefined, { type: 'start' })
  expect(root(state, { type: 'other' }) === state).toBe(true)
  expect(root(state, { type: 'add', by: 1 }).a).toEqual({ count: 1 })
  expect(state.a).toEqual({ count: 0 })
}, { hidden: true })

test('selectors remember undefined, and do not share memory', () => {
  let runs = 0
  const make = () => createSelector((s) => s.id, () => { runs++ })
  const [a, b] = [make(), make()]
  a({ id: NaN }); a({ id: NaN }); b({ id: NaN })
  expect(runs).toBe(2)
}, { hidden: true })

const makeState = () => ({ items: [{ id: 1, open: true, tags: ['x'] }, { id: 2, open: true, tags: [] }], user: { name: 'Asha', prefs: { dark: false } } })
const slice = (reducers, initialState = makeState()) => createSlice({ name: 'tickets', initialState, reducers })

test('creates actions and a reducer', () => {
  const { reducer, actions } = slice({ close: (state, { payload }) => { state.items.find((i) => i.id === payload).open = false } })
  expect(actions.close(2), 'action').toEqual({ type: 'tickets/close', payload: 2 })
  const next = reducer(undefined, actions.close(2))
  expect(next.items.map((i) => i.open), 'open').toEqual([true, false])
}, { stage: 2 })

test('copies only the way to the change', () => {
  const before = makeState()
  const { reducer, actions } = slice({ dark: (state) => { state.user.prefs.dark = true } })
  const after = reducer(before, actions.dark())
  expect(before, 'old state').toEqual(makeState())
  expect(after.user.prefs, 'new preferences').toEqual({ dark: true })
  expect([after === before, after.user === before.user, after.items === before.items], 'same state, user, items').toEqual([false, false, true])
}, { stage: 2 })

test('no difference means the same state', () => {
  const before = makeState()
  const { reducer, actions } = slice({
    same: (state) => { state.user.name = 'Asha'; state.items[0].open = true },
    look: (state) => { state.items.forEach((i) => i.tags.length) },
  })
  expect([actions.same(), actions.look(), { type: 'other/same' }].map((a) => reducer(before, a) === before), 'same object').toEqual([true, true, true])
}, { stage: 2 })

test('functions may return a new state', () => {
  const { reducer, actions } = slice({ add: (n, { payload }) => n + payload, reset: () => 0 }, 5)
  expect(reducer(undefined, actions.add(2)), 'after add').toBe(7)
  expect(reducer(7, actions.reset()), 'after reset').toBe(0)
}, { stage: 2 })

test('array methods and mixed results', () => {
  const before = makeState()
  const { reducer, actions } = slice({
    keep: (state, { payload }) => { state.items = state.items.filter((i) => i.id === payload) },
    add: (state, { payload }) => { state.items.push(payload); state.items.reverse() },
  })
  const kept = reducer(before, actions.keep(2))
  expect(kept.items, 'kept items').toEqual([{ id: 2, open: true, tags: [] }])
  expect(kept.items[0] === before.items[1], 'the kept item is the same object').toBe(true)
  expect(reducer(before, actions.add({ id: 3 })).items.map((i) => i.id), 'ids after push and reverse').toEqual([3, 2, 1])
}, { stage: 2 })

test('nested mixes contain no wrappers', () => {
  const before = makeState()
  const { reducer, actions } = slice({
    copy: (state) => { state.items = state.items.map((i) => ({ ...i, seen: true })); state.first = state.items[0].tags },
    returned: (state) => ({ ...state, user: { ...state.user, name: 'Ravi' } }),
    remove: (state) => { delete state.user.name; state.items[1].tags.push('new') },
  })
  const copied = reducer(before, actions.copy())
  expect([copied.items[0].tags === before.items[0].tags, copied.first === before.items[0].tags, copied.items[0].seen]).toEqual([true, true, true])
  structuredClone(copied) // a Proxy cannot be cloned
  const returned = reducer(before, actions.returned())
  expect([returned.items === before.items, returned.user.prefs === before.user.prefs, returned.user.name]).toEqual([true, true, 'Ravi'])
  structuredClone(returned)
  const removed = reducer(before, actions.remove())
  expect(removed.user).toEqual({ prefs: { dark: false } })
  expect([removed.items[0] === before.items[0], removed.items[1].tags]).toEqual([true, ['new']])
  expect(before).toEqual(makeState())
}, { stage: 2, hidden: true })

test('payloads are not modified, and results can be changed again', () => {
  const { reducer, actions } = slice({
    add: (state, { payload }) => { state.items.push(payload); state.items.at(-1).tags.push('late') },
    clear: (state) => { state.items.length = 0 },
  })
  const payload = Object.freeze({ id: 9, tags: Object.freeze(['a']) })
  const once = reducer(undefined, actions.add(payload))
  const twice = reducer(once, actions.add({ id: 10, tags: [] }))
  expect([payload.tags, once.items.length, once.items[2].tags, twice.items.length]).toEqual([['a'], 3, ['a', 'late'], 4])
  expect(reducer(twice, actions.clear()).items).toEqual([])
}, { stage: 2, hidden: true })
