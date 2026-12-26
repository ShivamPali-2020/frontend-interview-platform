// @vitest-environment jsdom
import { beforeAll, expect, test } from 'vitest'
import { check } from '@/lab/frame/sandbox'
import { stopTimers } from '@/lab/frame/stop-timers'
import { cards } from '@/lib/registry'
import { mine } from '../../../build/parts'
import { loadApp, loadSolution } from './load'

beforeAll(() => {
  // Unfinished code ignores promises and logs warnings. Neither is a failure of the platform.
  process.removeAllListeners('unhandledRejection').on('unhandledRejection', () => {})
  console.error = () => {}
})
stopTimers()

/** Also what is broken, and the step "Build" of a design. */
const apps = cards.filter(({ kind, stops }) => ['apps', 'incidents'].includes(kind) || stops?.includes('Build'))

test.each(mine(apps))('the solution of $slug passes every check', async (card) => {
  const { tests, locked, starter } = await loadApp(card)
  for (const file of locked) expect(starter[file]).toBeTruthy()
  const checks = await check(await loadSolution(card), tests, 2)
  expect(checks.filter((c) => !c.pass)).toEqual([])
  for (const stage of [1, 2]) for (const hidden of [true, false]) {
    expect(checks.some((c) => c.stage === stage && c.hidden === hidden)).toBe(true)
  }
}, 60_000)

test.each(mine(apps, 1))('the starter of $slug runs but does not pass', async (card) => {
  const { tests, starter } = await loadApp(card)
  const checks = await check(starter, tests, 1)
  expect(checks.some((c) => !c.pass)).toBe(true)
  expect(checks.filter((c) => c.error?.startsWith('The app crashed'))).toEqual([])
}, 60_000)
