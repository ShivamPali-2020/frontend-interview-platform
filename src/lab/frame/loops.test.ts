import { describe, expect, test } from 'vitest'
import { guardLoops } from './loops'

/** Runs code whose loops may take 1000 rounds in all. */
function run(code: string) {
  let left = 1000
  const tick = () => {
    if (!left--) throw new Error('stopped')
    return true
  }
  return new Function('tick', guardLoops(code, 'tick'))(tick)
}

describe('loops without an end are stopped', () => {
  test.each([
    'while (true) {}',
    'while (true);',
    'let i = 0; while (i < 1) i--',
    'do { } while (true)',
    'for (;;) {}',
    'for (;;);',
    'for (let i = 0; i >= 0; i++) {}',
    'for (let i = 0; ; i++) {}',
    'function* all() { let i = 0; while (true) yield i++ } for (const n of all()) { }',
    'const f = () => { while ((() => { ; ; return true })()) {} }; f()',
    'outer: while (true) { while (true) { continue outer } }',
  ])('%s', (code) => {
    expect(() => run(code)).toThrow('stopped')
  })
})

describe('everything else stays as it was', () => {
  test.each([
    ['let sum = 0; for (let i = 0; i < 10; i++) sum += i; return sum', 45],
    ['let sum = 0; for (const n of [1, 2, 3]) sum += n; return sum', 6],
    ['let keys = ""; for (const key in { a: 1, b: 2 }) { keys += key } return keys', 'ab'],
    ['let n = 5, sum = 0; while (n--) { if (n === 2) continue; sum += n } return sum', 8],
    ['let n = 0; do n++; while (n < 3); return n', 3],
    ['let a = 0, b = 0; while (a++, a < 4) b += a; return b', 6],
    ['const o = { while: 1, for: 2 }; return o.while + o.for', 3],
    ['return `while (true) {}` + "for (;;) {}" + /while \\(/.source // while (true) {}', 'while (true) {}for (;;) {}while \\('],
    ['let out = []; for (let i = 0, s = `${[1, 2].map((x) => { return x; })}`; i < 1; i++) out.push(s); return out[0]', '1,2'],
  ])('%s', (code, result) => {
    expect(run(code)).toBe(result)
    expect(guardLoops(code, 'tick').split('\n')).toHaveLength(code.split('\n').length)
  })
})
