const nextRender = () => sleep(5)

test('remembers a value between renders', async () => {
  const { useState, render } = createReact()
  let set
  const view = render(({ label }) => { const [n, setN] = useState(0); set = setN; return `${label}: ${n}` }, { label: 'Clicks' })
  expect(view.output, 'first output').toBe('Clicks: 0')
  set(5)
  await nextRender()
  expect(view.output, 'after setting').toBe('Clicks: 5')
  view.update({ label: 'Taps' })
  expect(view.output, 'after update').toBe('Taps: 5')
})

test('keeps several values apart', async () => {
  const { useState, render } = createReact()
  let setName, setAge
  const view = render(() => {
    const [name, a] = useState('Asha')
    const [age, b] = useState(30)
    setName = a; setAge = b
    return [name, age]
  })
  setAge(31)
  await nextRender()
  expect(view.output, 'output').toEqual(['Asha', 31])
  setName('Ravi')
  await nextRender()
  expect(view.output, 'output').toEqual(['Ravi', 31])
})

test('renders later, and only once', async () => {
  const { useState, render } = createReact()
  let set, calls = 0
  const view = render(() => { calls++; const [n, setN] = useState(0); set = setN; return n })
  set(1); set(2); set(3)
  expect([view.output, calls], 'output and calls before the microtask').toEqual([0, 1])
  await nextRender()
  expect([view.output, calls], 'output and calls after it').toEqual([3, 2])
})

test('a render sees a snapshot, and setValue never changes', async () => {
  const { useState, render } = createReact()
  const seen = [], setters = new Set()
  render(() => {
    const [n, setN] = useState(0)
    setters.add(setN)
    seen.push(() => n)
    return n
  })
  const [set] = setters
  set(1); await nextRender()
  set(2); await nextRender()
  expect(seen.map((read) => read())).toEqual([0, 1, 2])
  expect(setters.size).toBe(1)
}, { hidden: true })

test('renders in a microtask, before timers', async () => {
  const { useState, render } = createReact()
  let set
  const view = render(() => { const [n, setN] = useState('old'); set = setN; return n })
  const seen = []
  setTimeout(() => seen.push(view?.output), 0)
  set('new')
  await sleep(15)
  expect(seen).toEqual(['new'])
}, { hidden: true })

test('components do not share state', async () => {
  const { useState, render } = createReact()
  const setters = []
  const Counter = () => { const [n, setN] = useState(0); if (!setters.includes(setN)) setters.push(setN); return n }
  const [a, b] = [render(Counter), render(Counter)]
  setters[0](7)
  await nextRender()
  expect([a.output, b.output], 'both outputs').toEqual([7, 0])
}, { stage: 2 })

test('updater functions build on each other', async () => {
  const { useState, render } = createReact()
  let set
  const view = render(() => { const [n, setN] = useState(1); set = setN; return n })
  set((n) => n + 1); set((n) => n + 1); set((n) => n * 10)
  await nextRender()
  expect(view.output, 'output').toBe(30)
  set(5); set((n) => n + 1)
  await nextRender()
  expect(view.output, 'output').toBe(6)
}, { stage: 2 })

test('calculates the initial value once', async () => {
  const { useState, render } = createReact()
  let calls = 0
  const view = render(() => useState(() => { calls++; return 'heavy' })[0])
  view.update()
  view.update()
  expect([view.output, calls], 'output and calls').toEqual(['heavy', 1])
}, { stage: 2 })

test('skips renders that change nothing', async () => {
  const { useState, render } = createReact()
  let set, calls = 0
  render(() => { calls++; set = useState(NaN)[1] })
  set(NaN)
  await nextRender()
  set(1); set(NaN)
  await nextRender()
  expect(calls, 'component calls').toBe(1)
}, { stage: 2 })

test('useReducer', async () => {
  const { useState, useReducer, render } = createReact()
  let dispatch
  const view = render(() => {
    const [name] = useState('cart')
    const [items, send] = useReducer((list, action) => (action.type === 'add' ? [...list, action.item] : list), [])
    dispatch = send
    return [name, ...items]
  })
  dispatch({ type: 'add', item: 'mug' }); dispatch({ type: 'add', item: 'lamp' })
  await nextRender()
  expect(view.output, 'output').toEqual(['cart', 'mug', 'lamp'])
}, { stage: 2 })

test('refuses hooks outside a component and changing hooks', async () => {
  const { useState, render } = createReact()
  const fails = (fn) => { try { fn(); return false } catch { return true } }
  expect(fails(() => useState(0))).toBe(true)
  const Odd = ({ extra }) => { useState(1); if (extra) useState(2); return 'ok' }
  const one = render(Odd, { extra: false }), two = render(Odd, { extra: true })
  expect([fails(() => one.update({ extra: true })), fails(() => two.update({ extra: false }))]).toEqual([true, true])
  expect(fails(() => useState(0))).toBe(true)
  expect(render(Odd, { extra: true }).output).toBe('ok')
}, { stage: 2, hidden: true })

test('update includes waiting updates', async () => {
  const { useState, render } = createReact()
  let set, calls = 0
  const view = render(() => { calls++; const [n, setN] = useState(0); set = setN; return n })
  set((n) => n + 1)
  view.update()
  await nextRender()
  set((n) => n + 1)
  await nextRender()
  expect(view.output).toBe(2)
}, { stage: 2, hidden: true })
