export type Check = { name: string; stage: 1 | 2; hidden: boolean; pass: boolean; error?: string }
type TestOptions = { stage?: 1 | 2; hidden?: boolean }
type Test = Required<TestOptions> & { name: string; fn: () => unknown }

export type RunInput = { code: string; tests: string; exports: string[]; stage: 1 | 2 }

export const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/** The console of the lab only knows lines, so `console.time` becomes one. */
export function logStopwatches() {
  const started = new Map<string, number>()
  console.time = (label = 'default') => void started.set(label, performance.now())
  console.timeEnd = (label = 'default') => {
    if (started.has(label)) console.log(`${label}: ${(performance.now() - started.get(label)!).toFixed(1)} ms`)
    started.delete(label)
  }
}

export function format(value: unknown): string {
  if (typeof value === 'string') return JSON.stringify(value)
  if (typeof value === 'function') return `[function ${value.name || 'anonymous'}]`
  if (value instanceof Error) return `${value.name}: ${value.message}`
  if (value && typeof value === 'object') {
    try {
      return JSON.stringify(value, (_key, v) =>
        v === undefined ? 'undefined' : v instanceof Error ? `${v.name}: ${v.message}` : v,
      )
    } catch {
      return Object.prototype.toString.call(value)
    }
  }
  return String(value)
}

function equal(a: any, b: any): boolean {
  if (Object.is(a, b)) return true
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false
  if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false
  if (a instanceof Error) return a.message === b.message
  const keys = Object.keys(a)
  return (
    keys.length === Object.keys(b).length &&
    (!Array.isArray(a) || a.length === b.length) &&
    keys.every((key) => Object.hasOwn(b, key) && equal(a[key], b[key]))
  )
}

function expect(actual: any, label = 'value') {
  const check = (ok: boolean, wanted: string) => {
    if (!ok) throw new Error(`Expected ${label} ${wanted}, but got ${format(actual)}`)
  }
  return {
    toBe: (expected: unknown) => check(Object.is(actual, expected), `to be ${format(expected)}`),
    toEqual: (expected: unknown) => check(equal(actual, expected), `to equal ${format(expected)}`),
    toBeAtLeast: (min: number) => check(actual >= min, `to be at least ${min}`),
    toBeAtMost: (max: number) => check(actual <= max, `to be at most ${max}`),
  }
}

/** Resolves with the rejection reason. Fails if the promise fulfils. */
async function rejection(promise: unknown) {
  let value
  try {
    value = await promise
  } catch (error) {
    return error
  }
  throw new Error(`Expected a rejection, but it resolved with ${format(value)}`)
}

function withTimeout(work: Promise<unknown>, ms: number) {
  let timer: ReturnType<typeof setTimeout>
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('Timed out. Did a promise never settle?')), ms)
  })
  return Promise.race([work, timeout]).finally(() => clearTimeout(timer))
}

type SuiteOptions = { stage: 1 | 2; scope: Record<string, unknown>; timeout?: number; onCheck?: (check: Check) => void }

/** Runs test source one test at a time. `scope` holds the names the tests can use. */
export async function runSuite(source: string, { stage, scope, timeout = 1000, onCheck }: SuiteOptions) {
  const tests: Test[] = []
  const test = (name: string, fn: () => unknown, { stage = 1, hidden = false }: TestOptions = {}) =>
    tests.push({ name, fn, stage, hidden })
  const names = { test, expect, sleep, rejection, ...scope }
  new Function(...Object.keys(names), `"use strict";\n${source}`)(...Object.values(names))

  const checks: Check[] = []
  for (const { fn, ...meta } of tests.filter((t) => t.stage <= stage)) {
    let check: Check
    try {
      await withTimeout((async () => fn())(), timeout)
      check = { ...meta, pass: true }
    } catch (error) {
      check = { ...meta, pass: false, error: error instanceof Error ? error.message : format(error) }
    }
    checks.push(check)
    onCheck?.(check)
  }
  return checks
}

export async function runMission(input: RunInput, onCheck?: (check: Check) => void) {
  const pick = input.exports.map((name) => `${name}: typeof ${name} === 'undefined' ? undefined : ${name}`)
  const scope = new Function(`"use strict";\n${input.code}\nreturn { ${pick.join(', ')} }`)()
  return runSuite(input.tests, { stage: input.stage, scope, onCheck })
}
