test('effects run now and after changes', () => {
  const n = signal(1)
  const seen = []
  const stop = effect(() => { seen.push(n.value) })
  n.value = 2
  stop()
  n.value = 3
  expect(seen, 'values seen').toEqual([1, 2])
  expect(n.value, 'signal value').toBe(3)
})

test('computed values follow their inputs', () => {
  const price = signal(10)
  const quantity = signal(2)
  const total = computed(() => price.value * quantity.value)
  const label = computed(() => `Total ${total.value}`)
  expect(label.value).toBe('Total 20')
  quantity.value = 3
  expect(label.value).toBe('Total 30')
})

test('computed values are lazy and remembered', () => {
  const n = signal(1)
  let runs = 0
  const double = computed(() => { runs++; return n.value * 2 })
  expect(runs, 'runs before reading').toBe(0)
  double.value; double.value
  expect(runs, 'runs after two reads').toBe(1)
  n.value = 5
  expect(runs, 'runs before reading again').toBe(1)
  expect(double.value).toBe(10)
})

test('effects react through computed values, and identical values are ignored', () => {
  const n = signal(1)
  const label = computed(() => `n${computed(() => n.value).value}`)
  const seen = []
  effect(() => { seen.push(label.value) })
  n.value = 1
  n.value = 2
  n.value = NaN
  n.value = NaN
  expect(seen).toEqual(['n1', 'n2', 'nNaN'])
}, { hidden: true })

test('several effects, and undefined as a value', () => {
  const n = signal(undefined)
  const same = computed(() => n.value)
  let a = 0
  let b = 0
  const stop = effect(() => { a++; same.value })
  effect(() => { b++; n.value })
  n.value = 1
  stop(); stop()
  n.value = undefined
  expect([a, b, same.value]).toEqual([2, 3, undefined])
}, { hidden: true })

test('an effect runs once per change, with matching values', () => {
  const n = signal(1)
  const double = computed(() => n.value * 2)
  const triple = computed(() => n.value * 3)
  const seen = []
  effect(() => { seen.push([n.value, double.value, triple.value]) })
  n.value = 2
  expect(seen, 'values seen').toEqual([[1, 2, 3], [2, 4, 6]])
}, { stage: 2 })

test('unchanged computed values stop the change', () => {
  const n = signal(1)
  const isBig = computed(() => n.value > 10)
  let runs = 0
  effect(() => { runs++; isBig.value })
  n.value = 2
  expect(runs, 'runs').toBe(1)
  n.value = 20
  expect(runs, 'runs after a real change').toBe(2)
}, { stage: 2 })

test('batch causes one run', () => {
  const a = signal(1)
  const b = signal(2)
  const sum = computed(() => a.value + b.value)
  const seen = []
  effect(() => { seen.push(sum.value) })
  const result = batch(() => { a.value = 10; b.value = 20; return sum.value })
  expect(result, 'value read inside the batch').toBe(30)
  expect(seen, 'values seen').toEqual([3, 30])
}, { stage: 2 })

test('cleanup runs before the next run and on stop', () => {
  const n = signal(1)
  const log = []
  const stop = effect(() => { const v = n.value; log.push(`run ${v}`); return () => log.push(`clean ${v}`) })
  n.value = 2
  stop()
  expect(log, 'log').toEqual(['run 1', 'clean 1', 'run 2', 'clean 2'])
}, { stage: 2 })

test('dependencies follow the last run', () => {
  const show = signal(true)
  const name = signal('a')
  let effects = 0
  let calculations = 0
  const text = computed(() => { calculations++; return show.value ? name.value : 'hidden' })
  effect(() => { effects++; text.value })
  show.value = false
  name.value = 'b'
  expect([effects, calculations]).toEqual([2, 2])
  show.value = true
  expect([effects, text.value]).toEqual([3, 'b'])
}, { stage: 2, hidden: true })

test('nested batches, reverted values and effects that change signals', () => {
  const a = signal(1)
  const b = signal(0)
  const seen = []
  effect(() => { b.value = a.value * 10 })
  effect(() => { seen.push(b.value) })
  batch(() => { batch(() => { a.value = 2 }); a.value = 3 })
  expect(seen).toEqual([10, 30])
  const parity = computed(() => a.value % 2)
  let runs = 0
  effect(() => { runs++; parity.value })
  batch(() => { a.value = 4; a.value = 5 })
  expect(runs).toBe(1)
}, { stage: 2, hidden: true })

test('deep diamonds and stopping inside a batch', () => {
  const n = signal(1)
  const layers = [n]
  for (let i = 0; i < 12; i++) {
    const below = layers.at(-1)
    const left = computed(() => below.value + 1)
    const right = computed(() => below.value + 1)
    layers.push(computed(() => Math.max(left.value, right.value)))
  }
  let runs = 0
  const stop = effect(() => { runs++; layers.at(-1).value })
  n.value = 2
  expect([runs, layers.at(-1).value]).toEqual([2, 14])
  batch(() => { n.value = 3; stop() })
  expect(runs).toBe(2)
}, { stage: 2, hidden: true })
