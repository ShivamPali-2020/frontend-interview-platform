// @vitest-environment jsdom
import { beforeAll, describe, expect, test } from 'vitest'
import { assignments } from '.'
import { check } from './sandbox'
import { stopTimers } from './stop-timers'

beforeAll(() => {
  // Unfinished code ignores promises and logs warnings. Neither is a failure of the platform.
  process.removeAllListeners('unhandledRejection').on('unhandledRejection', () => {})
  console.error = () => {}
})
stopTimers()

test('order is unique and locked files exist', () => {
  expect(assignments.map((a) => a.order)).toEqual(assignments.map((_, i) => i + 1))
  for (const a of assignments) for (const file of a.locked) expect(a.starter[file]).toBeTruthy()
})

describe.each(assignments)('$slug', (assignment) => {
  test('the solution passes every check', async () => {
    const checks = await check(assignment.solution, assignment.tests, 2)
    expect(checks.filter((c) => !c.pass)).toEqual([])
    for (const stage of [1, 2]) for (const hidden of [true, false]) {
      expect(checks.some((c) => c.stage === stage && c.hidden === hidden)).toBe(true)
    }
  }, 60_000)

  test('the starter runs but does not pass', async () => {
    const checks = await check(assignment.starter, assignment.tests, 1)
    expect(checks.some((c) => !c.pass)).toBe(true)
    expect(checks.filter((c) => c.error?.startsWith('The app crashed'))).toEqual([])
  }, 60_000)
})
