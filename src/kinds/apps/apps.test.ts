// @vitest-environment jsdom
import { beforeAll, describe, expect, test } from 'vitest'
import { check } from '@/lab/frame/sandbox'
import { stopTimers } from '@/lab/frame/stop-timers'
import { cardsOf } from '@/lib/registry'
import { loadApp, loadSolution } from './load'

beforeAll(() => {
  // Unfinished code ignores promises and logs warnings. Neither is a failure of the platform.
  process.removeAllListeners('unhandledRejection').on('unhandledRejection', () => {})
  console.error = () => {}
})
stopTimers()

describe.each(cardsOf('apps'))('$slug', (card) => {
  test('the solution passes every check', async () => {
    const { tests, locked, starter } = await loadApp(card)
    for (const file of locked) expect(starter[file]).toBeTruthy()
    const checks = await check(await loadSolution(card), tests, 2)
    expect(checks.filter((c) => !c.pass)).toEqual([])
    for (const stage of [1, 2]) for (const hidden of [true, false]) {
      expect(checks.some((c) => c.stage === stage && c.hidden === hidden)).toBe(true)
    }
  }, 60_000)

  test('the starter runs but does not pass', async () => {
    const { tests, starter } = await loadApp(card)
    const checks = await check(starter, tests, 1)
    expect(checks.some((c) => !c.pass)).toBe(true)
    expect(checks.filter((c) => c.error?.startsWith('The app crashed'))).toEqual([])
  }, 60_000)
})
