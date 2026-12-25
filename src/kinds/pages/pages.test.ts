import { afterAll, describe, expect, test } from 'vitest'
import { cardsOf } from '@/lib/registry'
import type { Files } from '@/lib/content'
import { startChrome } from '../../../build/chrome'
import { loadApp, loadSolution } from '../apps/load'

const chrome = await startChrome()
afterAll(() => chrome?.close())

/** The preview has another size on every screen. */
const SIZES = [{ width: 420, height: 300 }, { width: 760, height: 900 }]

describe.skipIf(!chrome)('in a real Chrome', () => {
  async function check(files: Files, tests: string, stage: 1 | 2, size = SIZES[0]!) {
    const page = await chrome!.open(size)
    const checks = await page.evaluate(([files, tests, stage]) => window.lab.check(files, tests, stage, undefined, window.setWidth), [files, tests, stage] as const)
    await page.close()
    return checks
  }

  test.each(cardsOf('pages'))('the solution of $slug passes every check', async (card) => {
    const { tests, starter } = await loadApp(card)
    const solution = await loadSolution(card)
    expect(Object.keys(starter)).toEqual(['page.html', 'styles.css'])
    for (const size of SIZES) {
      const checks = await check(solution, tests, 2, size)
      expect(checks.filter((c) => !c.pass)).toEqual([])
      for (const stage of [1, 2]) for (const hidden of [true, false]) {
        expect(checks.some((c) => c.stage === stage && c.hidden === hidden)).toBe(true)
      }
    }
  }, 60_000)

  test.each(cardsOf('pages'))('the starter of $slug does not pass', async (card) => {
    const { tests, starter } = await loadApp(card)
    const checks = await check(starter, tests, 1)
    expect(checks.some((c) => !c.pass)).toBe(true)
    // Every check finds what it looks for.
    expect(checks.filter((c) => c.error?.startsWith('There is no'))).toEqual([])
  }, 60_000)
})
