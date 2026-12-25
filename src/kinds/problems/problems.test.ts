import { describe, expect, test } from 'vitest'
import { runMission, sleep } from '@/lab/frame/harness'
import { cardsOf } from '@/lib/registry'
import { mine } from '../../../build/parts'
import { loadProblem, loadSolution } from './load'

describe.each(mine(cardsOf('problems')))('$slug', (card) => {
  const run = async (code: string, stage: 1 | 2) => runMission({ ...(await loadProblem(card)), code, stage })

  test('the solution passes every check', async () => {
    const checks = await run(await loadSolution(card), 2)
    expect(checks.filter((c) => !c.pass)).toEqual([])
    for (const stage of [1, 2]) {
      expect(checks.some((c) => c.stage === stage && !c.hidden)).toBe(true)
      expect(checks.some((c) => c.stage === stage && c.hidden)).toBe(true)
    }
  })

  test('the starter does not pass', async () => {
    // Unfinished code ignores the promises it is given, so their rejections are expected here.
    const listeners = process.listeners('unhandledRejection')
    process.removeAllListeners('unhandledRejection').on('unhandledRejection', () => {})
    const checks = await run((await loadProblem(card)).starter, 1)
    await sleep(50)
    process.removeAllListeners('unhandledRejection')
    for (const listener of listeners) process.on('unhandledRejection', listener)
    expect(checks.some((c) => !c.pass)).toBe(true)
  }, 20_000)
})
