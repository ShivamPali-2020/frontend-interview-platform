function chat() {
  const react = createReact()
  const log = []
  const Chat = ({ room }) => {
    react.useEffect(() => { log.push(`join ${room}`); return () => log.push(`leave ${room}`) }, [room])
    log.push(`render ${room}`)
    return room
  }
  return { ...react, log, Chat }
}

test('runs after the component has returned', () => {
  const { render, log, Chat } = chat()
  const view = render(Chat, { room: 'cats' })
  expect(view.output, 'output').toBe('cats')
  expect(log, 'log').toEqual(['render cats', 'join cats'])
})

test('runs again only when a dependency changes', () => {
  const { render, log, Chat } = chat()
  const view = render(Chat, { room: 'cats' })
  view.update({ room: 'cats' })
  view.update({ room: 'dogs' })
  expect(log, 'log').toEqual(['render cats', 'join cats', 'render cats', 'render dogs', 'leave cats', 'join dogs'])
})

test('cleans up when the component ends', () => {
  const { render, log, Chat } = chat()
  const view = render(Chat, { room: 'cats' })
  view.unmount()
  expect(log.slice(2), 'log after mounting').toEqual(['leave cats'])
})

test('no list means always, an empty list means once', () => {
  const { useEffect, render } = createReact()
  let always = 0, once = 0
  const view = render(() => { useEffect(() => { always++ }); useEffect(() => { once++ }, []) })
  view.update(); view.update()
  expect([always, once], 'runs without a list and with an empty one').toEqual([3, 1])
})

test('compares every dependency with Object.is', () => {
  const { useEffect, render } = createReact()
  let runs = 0
  const view = render(({ deps }) => useEffect(() => { runs++ }, deps), { deps: [NaN, 1] })
  view.update({ deps: [NaN, 1] })
  expect(runs).toBe(1)
  view.update({ deps: [NaN, 2] })
  view.update({ deps: [NaN, '2'] })
  expect(runs).toBe(3)
}, { hidden: true })

test('effects are independent, and components too', () => {
  const { useEffect, render } = createReact()
  const log = []
  const Pair = ({ a, b }) => {
    useEffect(() => { log.push(`+a${a}`); return () => log.push(`-a${a}`) }, [a])
    useEffect(() => { log.push(`+b${b}`); return () => log.push(`-b${b}`) }, [b])
  }
  const one = render(Pair, { a: 1, b: 1 })
  const two = render(Pair, { a: 5, b: 5 })
  log.length = 0
  one.update({ a: 1, b: 2 })
  two.unmount()
  expect(log).toEqual(['-b1', '+b2', '-a5', '-b5'])
}, { hidden: true })

test('all cleanups run before new effects', () => {
  const { useEffect, render } = createReact()
  const log = []
  const view = render(({ n }) => {
    for (const id of ['a', 'b']) useEffect(() => { log.push(`+${id}${n}`); return () => log.push(`-${id}${n}`) }, [n])
  }, { n: 1 })
  view.update({ n: 2 })
  expect(log, 'log').toEqual(['+a1', '+b1', '-a1', '-b1', '+a2', '+b2'])
}, { stage: 2 })

test('strict rendering starts, stops and starts again', () => {
  const { useEffect, render } = createReact()
  const log = []
  const view = render(({ n }) => {
    for (const id of ['a', 'b']) useEffect(() => { log.push(`+${id}${n}`); return () => log.push(`-${id}${n}`) }, [n])
  }, { n: 1 }, { strict: true })
  expect(log, 'first render').toEqual(['+a1', '+b1', '-a1', '-b1', '+a1', '+b1'])
  log.length = 0
  view.update({ n: 2 })
  expect(log, 'later render').toEqual(['-a1', '-b1', '+a2', '+b2'])
}, { stage: 2 })

test('useRef keeps one object', () => {
  const { useRef, render } = createReact()
  const refs = []
  const view = render(() => { const ref = useRef(0); refs.push(ref); ref.current++; return ref.current })
  view.update(); view.update()
  expect(view.output, 'output').toBe(3)
  expect(refs.every((ref) => ref === refs[0]), 'same object').toBe(true)
}, { stage: 2 })

test('useMemo and useCallback keep their result', () => {
  const { useMemo, useCallback, render } = createReact()
  let runs = 0
  const callbacks = []
  const view = render(({ n }) => {
    callbacks.push(useCallback(() => n, [n]))
    return useMemo(() => { runs++; return n * 2 }, [n])
  }, { n: 1 })
  view.update({ n: 1 })
  expect([view.output, runs, callbacks[0] === callbacks[1]], 'output, runs, same callback').toEqual([2, 1, true])
  view.update({ n: 4 })
  expect([view.output, runs, callbacks[2]()], 'output, runs, callback result').toEqual([8, 2, 4])
}, { stage: 2 })

test('async effects, and silence after unmounting', () => {
  const { useEffect, render } = createReact()
  let runs = 0, cleaned = 0
  const view = render(() => {
    useEffect(async () => { runs++ })
    useEffect(() => { runs++; return () => { cleaned++ } })
  })
  view.update()
  expect([runs, cleaned]).toEqual([4, 1])
  view.unmount(); view.unmount(); view.update()
  expect([runs, cleaned]).toEqual([4, 2])
}, { stage: 2, hidden: true })

test('hooks of different kinds live side by side', () => {
  const { useEffect, useRef, useMemo, render } = createReact()
  const log = []
  const view = render(({ n }) => {
    const ref = useRef('r')
    useEffect(() => { log.push(`run ${ref.current}${n}`); return () => log.push(`stop ${n}`) }, [n])
    const text = useMemo(() => undefined, [])
    return [ref.current, text]
  }, { n: 1 }, { strict: true })
  view.update({ n: 1 })
  view.unmount()
  expect(log).toEqual(['run r1', 'stop 1', 'run r1', 'stop 1'])
  expect(view.output).toEqual(['r', undefined])
}, { stage: 2, hidden: true })
